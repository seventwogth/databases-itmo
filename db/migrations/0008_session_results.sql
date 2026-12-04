-- Победители определяются по place = 1 в results.
-- Для изменения RETURNS TABLE функции нужно пересоздать.
DROP FUNCTION finish_session(integer);
DROP FUNCTION get_session_result(integer);
DROP FUNCTION get_winners(integer);

CREATE FUNCTION finish_session(p_session_id integer)
RETURNS TABLE(status text, results jsonb)
LANGUAGE plpgsql AS $$
#variable_conflict use_column
DECLARE
    v_status session_status;
BEGIN
    SELECT s.status INTO v_status FROM game_sessions s WHERE s.session_id = p_session_id FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'lobby_not_found' USING ERRCODE = 'P0101';
    END IF;
    IF v_status = 'FINISHED' THEN
        RAISE EXCEPTION 'session_finished' USING ERRCODE = 'P0302';
    ELSIF v_status <> 'IN_PROGRESS' THEN
        RAISE EXCEPTION 'lobby_not_open' USING ERRCODE = 'P0102';
    END IF;
    IF NOT is_session_complete(p_session_id) THEN
        RAISE EXCEPTION 'session_not_complete' USING ERRCODE = 'P0301';
    END IF;
    UPDATE game_sessions s SET status = 'FINISHED' WHERE s.session_id = p_session_id;
    RETURN QUERY
    SELECT 'FINISHED'::text,
           (SELECT jsonb_agg(to_jsonb(st) ORDER BY st.place, st.player_id) FROM get_standings(p_session_id) st);
END;
$$;

CREATE FUNCTION get_session_result(p_session_id integer)
RETURNS TABLE(status text, results jsonb)
LANGUAGE plpgsql STABLE AS $$
#variable_conflict use_column
DECLARE
    v_status session_status;
BEGIN
    SELECT s.status INTO v_status FROM game_sessions s WHERE s.session_id = p_session_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'lobby_not_found' USING ERRCODE = 'P0101';
    END IF;
    IF v_status <> 'FINISHED' THEN
        RAISE EXCEPTION 'session_not_complete' USING ERRCODE = 'P0301';
    END IF;
    RETURN QUERY
    SELECT 'FINISHED'::text,
           (SELECT jsonb_agg(to_jsonb(st) ORDER BY st.place, st.player_id) FROM get_standings(p_session_id) st);
END;
$$;
