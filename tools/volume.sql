-- Multiplies the finished orders of the running demo 40 times (about 8,000 orders with lines, payments and logs),
-- to measure the app with more data than it normally keeps. Resetting the demo removes everything again.
-- Local test databases only.
BEGIN;
CREATE TEMP TABLE src AS SELECT id, ordernumber FROM ordering$customerorder WHERE NOT isopen AND ordernumber < 100000;
CREATE TEMP TABLE copies AS SELECT generate_series(1, 40) AS n;
DO $$
DECLARE t text; cols text; vals text;
BEGIN
  FOREACH t IN ARRAY ARRAY['ordering$customerorder', 'ordering$orderline', 'ordering$orderlinemodifier', 'ordering$paymentattempt', 'ordering$statuschange', 'ordering$logline'] LOOP
    SELECT string_agg(quote_ident(column_name), ', '),
           string_agg(CASE
             WHEN column_name = 'id' OR column_name LIKE 'ordering$%' THEN format('s.%I + c.n * 1000000000::bigint', column_name)
             WHEN column_name = 'ordernumber' THEN 's.ordernumber + c.n * 100000'
             WHEN column_name = 'orderlabel' THEN $q$'MX-' || (s.ordernumber + c.n * 100000)$q$
             WHEN column_name = 'trackingtoken' THEN 'md5(s.trackingtoken || c.n)'
             ELSE format('s.%I', column_name) END, ', ')
      INTO cols, vals FROM information_schema.columns WHERE table_name = t;
    EXECUTE format('INSERT INTO %I (%s) SELECT %s FROM %I s CROSS JOIN copies c WHERE %s', t, cols, vals, t,
      CASE t WHEN 'ordering$customerorder' THEN 's.id IN (SELECT id FROM src)'
             WHEN 'ordering$orderlinemodifier' THEN 's.ordering$orderlinemodifier_orderline IN (SELECT id FROM ordering$orderline WHERE ordering$orderline_customerorder IN (SELECT id FROM src))'
             ELSE format('s.%I IN (SELECT id FROM src)', t || '_customerorder') END);
  END LOOP;
END $$;
COMMIT;
ANALYZE;
