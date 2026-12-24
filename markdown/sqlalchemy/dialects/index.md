<!-- 원문: https://docs.sqlalchemy.org/en/21/dialects/index.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 방언

**방언(dialect)**은 SQLAlchemy가 다양한 종류의 [DBAPI](../glossary.md#term-DBAPI) 구현 및 데이터베이스와 통신하는 데 사용하는 시스템입니다. 이어지는 절에는 각 백엔드의 사용법에 관한 레퍼런스 문서와 참고 사항, 그리고 다양한 DBAPI에 관한 참고 사항이 담겨 있습니다.

모든 방언에는 적절한 DBAPI 드라이버가 설치되어 있어야 합니다.

## 포함된 방언

- [PostgreSQL](postgresql.md)
- [MySQL과 MariaDB](mysql.md)
- [SQLite](sqlite.md)
- [Oracle](oracle.md)
- [Microsoft SQL Server](mssql.md)

### 포함된 방언의 지원 버전

다음 표는 포함된 각 방언의 지원 수준을 요약한 것입니다.

**포함된 방언이 지원하는 데이터베이스 버전**

| Database | [지원 버전](#term-Supported-version) | [최선의 노력](#term-Best-effort) |
| --- | --- | --- |
| **Microsoft SQL Server** | 2012+ | 2005+ |
| **MySQL / MariaDB** | 5.6+ / 10+ | 5.0.2+ / 5.0.2+ |
| **Oracle Database** | 11+ | 9+ |
| **PostgreSQL** | 9.6+ | 9+ |
| **SQLite** | 3.12+ | 3.7.16+ |

### 지원 정의

**지원 버전**
  **지원 버전**은 언급된 데이터베이스 버전에서 대부분의 SQLAlchemy 기능이 동작해야 함을 나타냅니다. 모든 데이터베이스 버전을 CI에서 테스트하는 것은 아니므로 동작하지 않는 예외적인 경우가 있을 수 있습니다.

**최선의 노력**
  **최선의 노력**은 SQLAlchemy가 이러한 버전에서 기본 기능을 지원하려고 노력하지만, 일부 사용 사례에서는 지원되지 않는 기능이나 오류가 있을 가능성이 높음을 나타냅니다. 오래된 버전을 계속 지원하기 위해 관련 이슈가 있는 풀 리퀘스트가 받아들여질 수 있으며, 이는 사안별로 검토됩니다.

## 외부 방언

현재 유지 관리되고 있는 SQLAlchemy용 외부 방언 프로젝트는 다음과 같습니다.

| 데이터베이스 | 방언 |
| --- | --- |
| Actian Data Platform, Vector, Actian X, Ingres | [sqlalchemy-ingres](https://github.com/ActianCorp/sqlalchemy-ingres) |
| Amazon Athena | [pyathena](https://github.com/laughingman7743/PyAthena/) |
| Amazon Aurora DSQL | [aurora-dsql-sqlalchemy](https://pypi.org/project/aurora-dsql-sqlalchemy/) |
| Amazon DynamoDB | [pydynamodb](https://pypi.org/project/pydynamodb/) |
| Amazon Redshift(psycopg2 사용) | [sqlalchemy-redshift](https://pypi.org/project/sqlalchemy-redshift) |
| Apache Drill | [sqlalchemy-drill](https://github.com/JohnOmernik/sqlalchemy-drill) |
| Apache Druid | [pydruid](https://github.com/druid-io/pydruid) |
| Apache Hive 및 Presto | [PyHive](https://github.com/dropbox/PyHive#sqlalchemy) |
| Apache Solr | [sqlalchemy-solr](https://github.com/aadel/sqlalchemy-solr) |
| Clickhouse | [clickhouse-sqlalchemy](https://pypi.org/project/clickhouse-sqlalchemy/) |
| CockroachDB | [sqlalchemy-cockroachdb](https://github.com/cockroachdb/sqlalchemy-cockroachdb) |
| CrateDB | [sqlalchemy-cratedb](https://github.com/crate/sqlalchemy-cratedb) |
| Databend | [databend-sqlalchemy](https://github.com/datafuselabs/databend-sqlalchemy) |
| Databricks | [databricks](https://docs.databricks.com/en/dev-tools/sqlalchemy.html) |
| Denodo | [denodo-sqlalchemy](https://pypi.org/project/denodo-sqlalchemy/) |
| EXASolution | [sqlalchemy_exasol](https://github.com/blue-yonder/sqlalchemy_exasol) |
| Elasticsearch(읽기 전용) | [elasticsearch-dbapi](https://github.com/preset-io/elasticsearch-dbapi/) |
| Firebird | [sqlalchemy-firebird](https://github.com/pauldex/sqlalchemy-firebird) |
| Firebolt | [firebolt-sqlalchemy](https://pypi.org/project/firebolt-sqlalchemy/) |
| Google BigQuery | [sqlalchemy-bigquery](https://pypi.org/project/sqlalchemy-bigquery/) |
| Google Sheets | [gsheets](https://github.com/betodealmeida/gsheets-db-api) |
| Greenplum | [sqlalchemy-greenplum](https://github.com/PlaidCloud/sqlalchemy-greenplum) |
| HyperSQL (hsqldb) | [sqlalchemy-hsqldb](https://pypi.org/project/sqlalchemy-hsqldb/) |
| IBM DB2 및 Informix | [ibm-db-sa](https://pypi.org/project/ibm-db-sa/) |
| IBM Netezza Performance Server [[1]](#id3) | [nzalchemy](https://pypi.org/project/nzalchemy/) |
| Impala | [impyla](https://pypi.org/project/impyla/) |
| Kinetica | [sqlalchemy-kinetica](https://github.com/kineticadb/sqlalchemy-kinetica/) |
| Microsoft Access(pyodbc 사용) | [sqlalchemy-access](https://pypi.org/project/sqlalchemy-access/) |
| Microsoft SQL Server(python-tds 사용) | [sqlalchemy-pytds](https://pypi.org/project/sqlalchemy-pytds/) |
| Microsoft SQL Server(turbodbc 사용) | [sqlalchemy-turbodbc](https://pypi.org/project/sqlalchemy-turbodbc/) |
| Mimer SQL | [sqlalchemy-mimer](https://pypi.org/project/sqlalchemy-mimer) |
| MonetDB | [sqlalchemy-monetdb](https://github.com/MonetDB/sqlalchemy-monetdb) |
| MongoDB | [pymongosql](https://pypi.org/project/pymongosql/) |
| OceanBase | [oceanbase-sqlalchemy](https://github.com/oceanbase/ecology-plugins/tree/main/oceanbase-sqlalchemy-plugin) |
| OpenGauss | [openGauss-sqlalchemy](https://pypi.org/project/opengauss-sqlalchemy) |
| Opteryx | [opteryx-sqlalchemy](https://github.com/mabel-dev/opteryx-sqlalchemy) |
| Redis(ADBC 사용) | [adbc-driver-redis](https://pypi.org/project/adbc-driver-redis/) |
| Rockset | [rockset-sqlalchemy](https://pypi.org/project/rockset-sqlalchemy) |
| SAP ASE(이전 Sybase 방언의 포크) | [sqlalchemy-sybase](https://pypi.org/project/sqlalchemy-sybase/) |
| SAP HANA | [sqlalchemy-hana](https://github.com/SAP/sqlalchemy-hana) |
| SAP Sybase SQL Anywhere | [sqlalchemy-sqlany](https://github.com/sqlanywhere/sqlalchemy-sqlany) |
| Snowflake | [snowflake-sqlalchemy](https://github.com/snowflakedb/snowflake-sqlalchemy) |
| Teradata Vantage | [teradatasqlalchemy](https://pypi.org/project/teradatasqlalchemy/) |
| TiDB | [sqlalchemy-tidb](https://github.com/pingcap/sqlalchemy-tidb) |
| YDB | [ydb-sqlalchemy](https://github.com/ydb-platform/ydb-sqlalchemy/) |
| YugabyteDB | [sqlalchemy-yugabytedb](https://pypi.org/project/sqlalchemy-yugabytedb/) |

[[1](#id2)]

현재는 버전 1.3.x만 지원합니다.
