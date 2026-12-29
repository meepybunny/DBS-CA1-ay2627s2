-- REVIEW
ALTER TABLE review
  DROP COLUMN saleorder_id,
  ALTER COLUMN member_id DROP DEFAULT,
  ALTER COLUMN product_id DROP DEFAULT,
  ALTER COLUMN last_updated TYPE timestamp,
  ALTER COLUMN last_updated SET DEFAULT now(),
  ALTER COLUMN last_updated SET NOT NULL,
  ALTER COLUMN review_rating SET NOT NULL,
  ALTER COLUMN review_content SET NOT NULL,
  ADD CONSTRAINT review_rating_chk CHECK (review_rating BETWEEN 1 AND 5),
  ADD CONSTRAINT review_member_product_uq UNIQUE (member_id, product_id);

-- COMMENT
ALTER TABLE comment
  DROP COLUMN reply_content,
  ALTER COLUMN member_id DROP DEFAULT,
  ALTER COLUMN review_id DROP DEFAULT,
  ALTER COLUMN comment_content SET NOT NULL,
  ADD COLUMN parent_comment_id integer,
  ADD COLUMN created_at timestamp NOT NULL DEFAULT now(),
  ADD COLUMN status varchar(10) NOT NULL DEFAULT 'ACTIVE',
  ADD CONSTRAINT comment_status_chk CHECK (status IN ('ACTIVE', 'DELETED')),
  ADD CONSTRAINT parent_comment_idfk FOREIGN KEY (parent_comment_id)
    REFERENCES comment (comment_id),
  DROP CONSTRAINT review_idfk,
  ADD CONSTRAINT comment_review_idfk FOREIGN KEY (review_id)
    REFERENCES review (review_id) ON DELETE CASCADE;

-- CLEAN UP
DROP SEQUENCE IF EXISTS review_member_id_seq, review_product_id_seq,
  comment_member_id_seq, comment_review_id_seq;