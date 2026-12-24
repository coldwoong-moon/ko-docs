<!-- 원문: https://docs.langchain.com/langsmith/data-export-downstream | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 내보낸 데이터 가져오기

LangSmith에서 대량으로 내보낸 Parquet 데이터를 BigQuery, Snowflake, Redshift, Clickhouse, DuckDB로 가져옵니다.

대부분의 분석 시스템은 S3와 Parquet 형식의 데이터 가져오기를 일반적으로 지원합니다. 아래 문서 링크를 참고하세요.

## BigQuery

BigQuery로 데이터를 가져오려면 [Parquet에서 데이터 불러오기](https://cloud.google.com/bigquery/docs/loading-data-cloud-storage-parquet)와
[Hive 파티션 불러오기](https://cloud.google.com/bigquery/docs/hive-partitioned-loads-gcs)를 참고하세요.

## Snowflake

[클라우드에서 불러오기 문서](https://docs.snowflake.com/en/user-guide/tutorials/load-from-cloud-tutorial)를 따라 S3에서 Snowflake로 데이터를 불러올 수 있습니다.

## RedShift

[AWS COPY 명령 문서](https://docs.aws.amazon.com/redshift/latest/dg/r_COPY.html)를 따라 S3나 Parquet의 데이터를 Amazon Redshift로 COPY할 수 있습니다.

## Clickhouse

Clickhouse에서 S3 / Parquet 형식의 데이터를 직접 쿼리할 수 있습니다. 예를 들어 GCS를 사용한다면 다음과 같이 데이터를 쿼리할 수 있습니다.

```sql
SELECT count(distinct id) FROM s3('https://storage.googleapis.com/<bucket>/<prefix>/export_id=<export_id>/**',
 'access_key_id', 'access_secret', 'Parquet')
```

자세한 내용은 [Clickhouse S3 통합 문서](https://clickhouse.com/docs/en/engines/table-engines/integrations/s3)를 참고하세요.

## DuckDB

DuckDB를 사용해 SQL로 S3의 데이터를 메모리에서 쿼리할 수 있습니다. [S3 가져오기 문서](https://duckdb.org/docs/guides/network_cloud_storage/s3_import.html)를 참고하세요.
