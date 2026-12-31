-- FUNCTION: public.get_reviews(integer)

-- DROP FUNCTION IF EXISTS public.get_reviews(integer);

CREATE OR REPLACE FUNCTION public.get_reviews(
	p_member_id integer)
    RETURNS TABLE(review_id integer, product_name character varying, review_rating integer, review_content text, last_updated timestamp without time zone) 
    LANGUAGE 'plpgsql'
    COST 100
    VOLATILE PARALLEL UNSAFE
    ROWS 1000

AS $BODY$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM member m WHERE m.id = p_member_id) THEN
    RAISE EXCEPTION 'Member not found';
  END IF;

  RETURN QUERY
  SELECT r.review_id, p.name, r.review_rating,
         r.review_content, r.last_updated
  FROM review r
  JOIN product p ON p.id = r.product_id
  WHERE r.member_id = p_member_id
  ORDER BY r.last_updated DESC;
END; 
$BODY$;

ALTER FUNCTION public.get_reviews(integer)
    OWNER TO postgres;