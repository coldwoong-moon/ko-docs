<!-- 원문: https://www.postgresql.org/docs/19/sql-keywords-appendix.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 부록 C. SQL 키워드 {#SQL-KEYWORDS-APPENDIX}

[표 C.1](#KEYWORDS-TABLE)은 SQL 표준과 PostgreSQL 19.0에서 키워드인 모든 토큰을 나열합니다. 배경 정보는 [4.1.1절](sql-syntax-lexical.md#SQL-SYNTAX-IDENTIFIERS)에서 찾을 수 있습니다. (공간상의 이유로 SQL 표준의 최신 두 버전과, 역사적 비교를 위한 SQL-92만 포함합니다. 이들과 다른 중간 표준 버전 사이의 차이는 작습니다.)

SQL은 *예약* 키워드와 *비예약* 키워드를 구분합니다. 표준에 따르면 예약 키워드만이 진정한 키워드이며, 식별자로는 절대 허용되지 않습니다. 비예약 키워드는 특정 문맥에서만 특별한 의미를 가지며 다른 문맥에서는 식별자로 사용할 수 있습니다. 대부분의 비예약 키워드는 사실 SQL이 지정한 내장 테이블과 함수의 이름입니다. 비예약 키워드라는 개념은 본질적으로 어떤 문맥에서 단어에 미리 정의된 의미가 부여되어 있음을 선언하기 위해서만 존재합니다.

PostgreSQL 파서에서는 상황이 조금 더 복잡합니다. 식별자로 절대 사용할 수 없는 토큰부터 파서에서 특별한 지위가 전혀 없이 일반 식별자로 간주되는 토큰까지 여러 종류의 토큰이 있습니다. (후자는 보통 SQL이 지정한 함수의 경우입니다.) PostgreSQL에서는 예약 키워드조차 완전히 예약된 것은 아니며 열 레이블로 사용할 수 있습니다(예를 들어 `CHECK`가 예약 키워드인데도 `SELECT 55 AS CHECK`를 사용할 수 있습니다).

[표 C.1](#KEYWORDS-TABLE)의 PostgreSQL 열에서는 파서가 명시적으로 알고 있지만 열 이름이나 테이블 이름으로 허용되는 키워드를 "비예약"으로 분류합니다. 그 밖의 면에서는 비예약인 일부 키워드는 함수 이름이나 데이터 타입 이름으로 사용할 수 없으며 그에 맞게 표시되어 있습니다. (이러한 단어의 대부분은 특별한 구문을 가진 내장 함수나 데이터 타입을 나타냅니다. 함수나 타입은 여전히 사용할 수 있지만 사용자가 재정의할 수는 없습니다.) "예약"으로 표시된 것은 열 이름이나 테이블 이름으로 허용되지 않는 토큰입니다. 일부 예약 키워드는 함수나 데이터 타입의 이름으로 허용되며, 이 역시 표에 나와 있습니다. 그렇게 표시되어 있지 않으면 예약 키워드는 열 레이블로만 허용됩니다. 이 열이 비어 있으면 PostgreSQL이 그 단어를 일반 식별자로 취급한다는 뜻입니다.

또한 대부분의 키워드는 ([7.3.2절](queries-select-lists.md#QUERIES-COLUMN-LABELS)에서 설명한 대로) 앞에 `AS`를 쓰지 않고 "그대로" 열 레이블로 사용할 수 있지만, 모호성을 피하기 위해 앞에 `AS`가 필요한 키워드도 몇 개 있습니다. 이러한 키워드는 표에 "`AS` 필요"로 표시되어 있습니다.

일반적인 규칙으로, 나열된 키워드를 식별자로 사용하는 명령에서 엉뚱한 파서 오류가 발생하면 식별자를 따옴표로 묶어 문제가 사라지는지 확인해 보세요.

[표 C.1](#KEYWORDS-TABLE)을 살펴보기 전에, PostgreSQL에서 키워드가 예약되어 있지 않다고 해서 그 단어와 관련된 기능이 구현되지 않았다는 뜻은 아니라는 점을 이해하는 것이 중요합니다. 반대로 키워드가 있다고 해서 기능이 존재함을 나타내는 것도 아닙니다.

<a id="KEYWORDS-TABLE"></a>**표 C.1. SQL 키워드**

| 키워드 | PostgreSQL | SQL:2023 | SQL:2016 | SQL-92 |
| --- | --- | --- | --- | --- |
| `A` |  | 비예약 | 비예약 |  |
| `ABORT` | 비예약 |  |  |  |
| `ABS` |  | 예약 | 예약 |  |
| `ABSENT` | 비예약 | 예약 | 예약 |  |
| `ABSOLUTE` | 비예약 | 비예약 | 비예약 | 예약 |
| `ACCESS` | 비예약 |  |  |  |
| `ACCORDING` |  | 비예약 | 비예약 |  |
| `ACOS` |  | 예약 | 예약 |  |
| `ACTION` | 비예약 | 비예약 | 비예약 | 예약 |
| `ADA` |  | 비예약 | 비예약 | 비예약 |
| `ADD` | 비예약 | 비예약 | 비예약 | 예약 |
| `ADMIN` | 비예약 | 비예약 | 비예약 |  |
| `AFTER` | 비예약 | 비예약 | 비예약 |  |
| `AGGREGATE` | 비예약 |  |  |  |
| `ALL` | 예약 | 예약 | 예약 | 예약 |
| `ALLOCATE` |  | 예약 | 예약 | 예약 |
| `ALSO` | 비예약 |  |  |  |
| `ALTER` | 비예약 | 예약 | 예약 | 예약 |
| `ALWAYS` | 비예약 | 비예약 | 비예약 |  |
| `ANALYSE` | 예약 |  |  |  |
| `ANALYZE` | 예약 |  |  |  |
| `AND` | 예약 | 예약 | 예약 | 예약 |
| `ANY` | 예약 | 예약 | 예약 | 예약 |
| `ANY_VALUE` |  | 예약 |  |  |
| `ARE` |  | 예약 | 예약 | 예약 |
| `ARRAY` | 예약, `AS` 필요 | 예약 | 예약 |  |
| `ARRAY_AGG` |  | 예약 | 예약 |  |
| `ARRAY_​MAX_​CARDINALITY` |  | 예약 | 예약 |  |
| `AS` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `ASC` | 예약 | 비예약 | 비예약 | 예약 |
| `ASENSITIVE` | 비예약 | 예약 | 예약 |  |
| `ASIN` |  | 예약 | 예약 |  |
| `ASSERTION` | 비예약 | 비예약 | 비예약 | 예약 |
| `ASSIGNMENT` | 비예약 | 비예약 | 비예약 |  |
| `ASYMMETRIC` | 예약 | 예약 | 예약 |  |
| `AT` | 비예약 | 예약 | 예약 | 예약 |
| `ATAN` |  | 예약 | 예약 |  |
| `ATOMIC` | 비예약 | 예약 | 예약 |  |
| `ATTACH` | 비예약 |  |  |  |
| `ATTRIBUTE` | 비예약 | 비예약 | 비예약 |  |
| `ATTRIBUTES` |  | 비예약 | 비예약 |  |
| `AUTHORIZATION` | 예약(함수나 타입은 될 수 있음) | 예약 | 예약 | 예약 |
| `AVG` |  | 예약 | 예약 | 예약 |
| `BACKWARD` | 비예약 |  |  |  |
| `BASE64` |  | 비예약 | 비예약 |  |
| `BEFORE` | 비예약 | 비예약 | 비예약 |  |
| `BEGIN` | 비예약 | 예약 | 예약 | 예약 |
| `BEGIN_FRAME` |  | 예약 | 예약 |  |
| `BEGIN_PARTITION` |  | 예약 | 예약 |  |
| `BERNOULLI` |  | 비예약 | 비예약 |  |
| `BETWEEN` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `BIGINT` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `BINARY` | 예약(함수나 타입은 될 수 있음) | 예약 | 예약 |  |
| `BIT` | 비예약(함수나 타입은 될 수 없음) |  |  | 예약 |
| `BIT_LENGTH` |  |  |  | 예약 |
| `BLOB` |  | 예약 | 예약 |  |
| `BLOCKED` |  | 비예약 | 비예약 |  |
| `BOM` |  | 비예약 | 비예약 |  |
| `BOOLEAN` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `BOTH` | 예약 | 예약 | 예약 | 예약 |
| `BREADTH` | 비예약 | 비예약 | 비예약 |  |
| `BTRIM` |  | 예약 |  |  |
| `BY` | 비예약 | 예약 | 예약 | 예약 |
| `C` |  | 비예약 | 비예약 | 비예약 |
| `CACHE` | 비예약 |  |  |  |
| `CALL` | 비예약 | 예약 | 예약 |  |
| `CALLED` | 비예약 | 예약 | 예약 |  |
| `CARDINALITY` |  | 예약 | 예약 |  |
| `CASCADE` | 비예약 | 비예약 | 비예약 | 예약 |
| `CASCADED` | 비예약 | 예약 | 예약 | 예약 |
| `CASE` | 예약 | 예약 | 예약 | 예약 |
| `CAST` | 예약 | 예약 | 예약 | 예약 |
| `CATALOG` | 비예약 | 비예약 | 비예약 | 예약 |
| `CATALOG_NAME` |  | 비예약 | 비예약 | 비예약 |
| `CEIL` |  | 예약 | 예약 |  |
| `CEILING` |  | 예약 | 예약 |  |
| `CHAIN` | 비예약 | 비예약 | 비예약 |  |
| `CHAINING` |  | 비예약 | 비예약 |  |
| `CHAR` | 비예약(함수나 타입은 될 수 없음), `AS` 필요 | 예약 | 예약 | 예약 |
| `CHARACTER` | 비예약(함수나 타입은 될 수 없음), `AS` 필요 | 예약 | 예약 | 예약 |
| `CHARACTERISTICS` | 비예약 | 비예약 | 비예약 |  |
| `CHARACTERS` |  | 비예약 | 비예약 |  |
| `CHARACTER_LENGTH` |  | 예약 | 예약 | 예약 |
| `CHARACTER_​SET_​CATALOG` |  | 비예약 | 비예약 | 비예약 |
| `CHARACTER_SET_NAME` |  | 비예약 | 비예약 | 비예약 |
| `CHARACTER_SET_SCHEMA` |  | 비예약 | 비예약 | 비예약 |
| `CHAR_LENGTH` |  | 예약 | 예약 | 예약 |
| `CHECK` | 예약 | 예약 | 예약 | 예약 |
| `CHECKPOINT` | 비예약 |  |  |  |
| `CLASS` | 비예약 |  |  |  |
| `CLASSIFIER` |  | 예약 | 예약 |  |
| `CLASS_ORIGIN` |  | 비예약 | 비예약 | 비예약 |
| `CLOB` |  | 예약 | 예약 |  |
| `CLOSE` | 비예약 | 예약 | 예약 | 예약 |
| `CLUSTER` | 비예약 |  |  |  |
| `COALESCE` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `COBOL` |  | 비예약 | 비예약 | 비예약 |
| `COLLATE` | 예약 | 예약 | 예약 | 예약 |
| `COLLATION` | 예약(함수나 타입은 될 수 있음) | 비예약 | 비예약 | 예약 |
| `COLLATION_CATALOG` |  | 비예약 | 비예약 | 비예약 |
| `COLLATION_NAME` |  | 비예약 | 비예약 | 비예약 |
| `COLLATION_SCHEMA` |  | 비예약 | 비예약 | 비예약 |
| `COLLECT` |  | 예약 | 예약 |  |
| `COLUMN` | 예약 | 예약 | 예약 | 예약 |
| `COLUMNS` | 비예약 | 비예약 | 비예약 |  |
| `COLUMN_NAME` |  | 비예약 | 비예약 | 비예약 |
| `COMMAND_FUNCTION` |  | 비예약 | 비예약 | 비예약 |
| `COMMAND_​FUNCTION_​CODE` |  | 비예약 | 비예약 |  |
| `COMMENT` | 비예약 |  |  |  |
| `COMMENTS` | 비예약 |  |  |  |
| `COMMIT` | 비예약 | 예약 | 예약 | 예약 |
| `COMMITTED` | 비예약 | 비예약 | 비예약 | 비예약 |
| `COMPRESSION` | 비예약 |  |  |  |
| `CONCURRENTLY` | 예약(함수나 타입은 될 수 있음) |  |  |  |
| `CONDITION` |  | 예약 | 예약 |  |
| `CONDITIONAL` | 비예약 | 비예약 | 비예약 |  |
| `CONDITION_NUMBER` |  | 비예약 | 비예약 | 비예약 |
| `CONFIGURATION` | 비예약 |  |  |  |
| `CONFLICT` | 비예약 |  |  |  |
| `CONNECT` |  | 예약 | 예약 | 예약 |
| `CONNECTION` | 비예약 | 비예약 | 비예약 | 예약 |
| `CONNECTION_NAME` |  | 비예약 | 비예약 | 비예약 |
| `CONSTRAINT` | 예약 | 예약 | 예약 | 예약 |
| `CONSTRAINTS` | 비예약 | 비예약 | 비예약 | 예약 |
| `CONSTRAINT_CATALOG` |  | 비예약 | 비예약 | 비예약 |
| `CONSTRAINT_NAME` |  | 비예약 | 비예약 | 비예약 |
| `CONSTRAINT_SCHEMA` |  | 비예약 | 비예약 | 비예약 |
| `CONSTRUCTOR` |  | 비예약 | 비예약 |  |
| `CONTAINS` |  | 예약 | 예약 |  |
| `CONTENT` | 비예약 | 비예약 | 비예약 |  |
| `CONTINUE` | 비예약 | 비예약 | 비예약 | 예약 |
| `CONTROL` |  | 비예약 | 비예약 |  |
| `CONVERSION` | 비예약 |  |  |  |
| `CONVERT` |  | 예약 | 예약 | 예약 |
| `COPARTITION` |  | 비예약 |  |  |
| `COPY` | 비예약 | 예약 | 예약 |  |
| `CORR` |  | 예약 | 예약 |  |
| `CORRESPONDING` |  | 예약 | 예약 | 예약 |
| `COS` |  | 예약 | 예약 |  |
| `COSH` |  | 예약 | 예약 |  |
| `COST` | 비예약 |  |  |  |
| `COUNT` |  | 예약 | 예약 | 예약 |
| `COVAR_POP` |  | 예약 | 예약 |  |
| `COVAR_SAMP` |  | 예약 | 예약 |  |
| `CREATE` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `CROSS` | 예약(함수나 타입은 될 수 있음) | 예약 | 예약 | 예약 |
| `CSV` | 비예약 |  |  |  |
| `CUBE` | 비예약 | 예약 | 예약 |  |
| `CUME_DIST` |  | 예약 | 예약 |  |
| `CURRENT` | 비예약 | 예약 | 예약 | 예약 |
| `CURRENT_CATALOG` | 예약 | 예약 | 예약 |  |
| `CURRENT_DATE` | 예약 | 예약 | 예약 | 예약 |
| `CURRENT_​DEFAULT_​TRANSFORM_​GROUP` |  | 예약 | 예약 |  |
| `CURRENT_PATH` |  | 예약 | 예약 |  |
| `CURRENT_ROLE` | 예약 | 예약 | 예약 |  |
| `CURRENT_ROW` |  | 예약 | 예약 |  |
| `CURRENT_SCHEMA` | 예약(함수나 타입은 될 수 있음) | 예약 | 예약 |  |
| `CURRENT_TIME` | 예약 | 예약 | 예약 | 예약 |
| `CURRENT_TIMESTAMP` | 예약 | 예약 | 예약 | 예약 |
| `CURRENT_​TRANSFORM_​GROUP_​FOR_​TYPE` |  | 예약 | 예약 |  |
| `CURRENT_USER` | 예약 | 예약 | 예약 | 예약 |
| `CURSOR` | 비예약 | 예약 | 예약 | 예약 |
| `CURSOR_NAME` |  | 비예약 | 비예약 | 비예약 |
| `CYCLE` | 비예약 | 예약 | 예약 |  |
| `DATA` | 비예약 | 비예약 | 비예약 | 비예약 |
| `DATABASE` | 비예약 |  |  |  |
| `DATALINK` |  | 예약 | 예약 |  |
| `DATE` |  | 예약 | 예약 | 예약 |
| `DATETIME_​INTERVAL_​CODE` |  | 비예약 | 비예약 | 비예약 |
| `DATETIME_​INTERVAL_​PRECISION` |  | 비예약 | 비예약 | 비예약 |
| `DAY` | 비예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `DB` |  | 비예약 | 비예약 |  |
| `DEALLOCATE` | 비예약 | 예약 | 예약 | 예약 |
| `DEC` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `DECFLOAT` |  | 예약 | 예약 |  |
| `DECIMAL` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `DECLARE` | 비예약 | 예약 | 예약 | 예약 |
| `DEFAULT` | 예약 | 예약 | 예약 | 예약 |
| `DEFAULTS` | 비예약 | 비예약 | 비예약 |  |
| `DEFERRABLE` | 예약 | 비예약 | 비예약 | 예약 |
| `DEFERRED` | 비예약 | 비예약 | 비예약 | 예약 |
| `DEFINE` |  | 예약 | 예약 |  |
| `DEFINED` |  | 비예약 | 비예약 |  |
| `DEFINER` | 비예약 | 비예약 | 비예약 |  |
| `DEGREE` |  | 비예약 | 비예약 |  |
| `DELETE` | 비예약 | 예약 | 예약 | 예약 |
| `DELIMITER` | 비예약 |  |  |  |
| `DELIMITERS` | 비예약 |  |  |  |
| `DENSE_RANK` |  | 예약 | 예약 |  |
| `DEPENDS` | 비예약 |  |  |  |
| `DEPTH` | 비예약 | 비예약 | 비예약 |  |
| `DEREF` |  | 예약 | 예약 |  |
| `DERIVED` |  | 비예약 | 비예약 |  |
| `DESC` | 예약 | 비예약 | 비예약 | 예약 |
| `DESCRIBE` |  | 예약 | 예약 | 예약 |
| `DESCRIPTOR` |  | 비예약 | 비예약 | 예약 |
| `DETACH` | 비예약 |  |  |  |
| `DETERMINISTIC` |  | 예약 | 예약 |  |
| `DIAGNOSTICS` |  | 비예약 | 비예약 | 예약 |
| `DICTIONARY` | 비예약 |  |  |  |
| `DISABLE` | 비예약 |  |  |  |
| `DISCARD` | 비예약 |  |  |  |
| `DISCONNECT` |  | 예약 | 예약 | 예약 |
| `DISPATCH` |  | 비예약 | 비예약 |  |
| `DISTINCT` | 예약 | 예약 | 예약 | 예약 |
| `DLNEWCOPY` |  | 예약 | 예약 |  |
| `DLPREVIOUSCOPY` |  | 예약 | 예약 |  |
| `DLURLCOMPLETE` |  | 예약 | 예약 |  |
| `DLURLCOMPLETEONLY` |  | 예약 | 예약 |  |
| `DLURLCOMPLETEWRITE` |  | 예약 | 예약 |  |
| `DLURLPATH` |  | 예약 | 예약 |  |
| `DLURLPATHONLY` |  | 예약 | 예약 |  |
| `DLURLPATHWRITE` |  | 예약 | 예약 |  |
| `DLURLSCHEME` |  | 예약 | 예약 |  |
| `DLURLSERVER` |  | 예약 | 예약 |  |
| `DLVALUE` |  | 예약 | 예약 |  |
| `DO` | 예약 |  |  |  |
| `DOCUMENT` | 비예약 | 비예약 | 비예약 |  |
| `DOMAIN` | 비예약 | 비예약 | 비예약 | 예약 |
| `DOUBLE` | 비예약 | 예약 | 예약 | 예약 |
| `DROP` | 비예약 | 예약 | 예약 | 예약 |
| `DYNAMIC` |  | 예약 | 예약 |  |
| `DYNAMIC_FUNCTION` |  | 비예약 | 비예약 | 비예약 |
| `DYNAMIC_​FUNCTION_​CODE` |  | 비예약 | 비예약 |  |
| `EACH` | 비예약 | 예약 | 예약 |  |
| `ELEMENT` |  | 예약 | 예약 |  |
| `ELSE` | 예약 | 예약 | 예약 | 예약 |
| `EMPTY` | 비예약 | 예약 | 예약 |  |
| `ENABLE` | 비예약 |  |  |  |
| `ENCODING` | 비예약 | 비예약 | 비예약 |  |
| `ENCRYPTED` | 비예약 |  |  |  |
| `END` | 예약 | 예약 | 예약 | 예약 |
| `END-EXEC` |  | 예약 | 예약 | 예약 |
| `END_FRAME` |  | 예약 | 예약 |  |
| `END_PARTITION` |  | 예약 | 예약 |  |
| `ENFORCED` | 비예약 | 비예약 | 비예약 |  |
| `ENUM` | 비예약 |  |  |  |
| `EQUALS` |  | 예약 | 예약 |  |
| `ERROR` | 비예약 | 비예약 | 비예약 |  |
| `ESCAPE` | 비예약 | 예약 | 예약 | 예약 |
| `EVENT` | 비예약 |  |  |  |
| `EVERY` |  | 예약 | 예약 |  |
| `EXCEPT` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `EXCEPTION` |  |  |  | 예약 |
| `EXCLUDE` | 비예약 | 비예약 | 비예약 |  |
| `EXCLUDING` | 비예약 | 비예약 | 비예약 |  |
| `EXCLUSIVE` | 비예약 |  |  |  |
| `EXEC` |  | 예약 | 예약 | 예약 |
| `EXECUTE` | 비예약 | 예약 | 예약 | 예약 |
| `EXISTS` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `EXP` |  | 예약 | 예약 |  |
| `EXPLAIN` | 비예약 |  |  |  |
| `EXPRESSION` | 비예약 | 비예약 | 비예약 |  |
| `EXTENSION` | 비예약 |  |  |  |
| `EXTERNAL` | 비예약 | 예약 | 예약 | 예약 |
| `EXTRACT` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `FALSE` | 예약 | 예약 | 예약 | 예약 |
| `FAMILY` | 비예약 |  |  |  |
| `FETCH` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `FILE` |  | 비예약 | 비예약 |  |
| `FILTER` | 비예약, `AS` 필요 | 예약 | 예약 |  |
| `FINAL` |  | 비예약 | 비예약 |  |
| `FINALIZE` | 비예약 |  |  |  |
| `FINISH` |  | 비예약 | 비예약 |  |
| `FIRST` | 비예약 | 비예약 | 비예약 | 예약 |
| `FIRST_VALUE` |  | 예약 | 예약 |  |
| `FLAG` |  | 비예약 | 비예약 |  |
| `FLOAT` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `FLOOR` |  | 예약 | 예약 |  |
| `FOLLOWING` | 비예약 | 비예약 | 비예약 |  |
| `FOR` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `FORCE` | 비예약 |  |  |  |
| `FOREIGN` | 예약 | 예약 | 예약 | 예약 |
| `FORMAT` | 비예약 | 비예약 | 비예약 |  |
| `FORTRAN` |  | 비예약 | 비예약 | 비예약 |
| `FORWARD` | 비예약 |  |  |  |
| `FOUND` |  | 비예약 | 비예약 | 예약 |
| `FRAME_ROW` |  | 예약 | 예약 |  |
| `FREE` |  | 예약 | 예약 |  |
| `FREEZE` | 예약(함수나 타입은 될 수 있음) |  |  |  |
| `FROM` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `FS` |  | 비예약 | 비예약 |  |
| `FULFILL` |  | 비예약 | 비예약 |  |
| `FULL` | 예약(함수나 타입은 될 수 있음) | 예약 | 예약 | 예약 |
| `FUNCTION` | 비예약 | 예약 | 예약 |  |
| `FUNCTIONS` | 비예약 |  |  |  |
| `FUSION` |  | 예약 | 예약 |  |
| `G` |  | 비예약 | 비예약 |  |
| `GENERAL` |  | 비예약 | 비예약 |  |
| `GENERATED` | 비예약 | 비예약 | 비예약 |  |
| `GET` |  | 예약 | 예약 | 예약 |
| `GLOBAL` | 비예약 | 예약 | 예약 | 예약 |
| `GO` |  | 비예약 | 비예약 | 예약 |
| `GOTO` |  | 비예약 | 비예약 | 예약 |
| `GRANT` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `GRANTED` | 비예약 | 비예약 | 비예약 |  |
| `GREATEST` | 비예약(함수나 타입은 될 수 없음) | 예약 |  |  |
| `GROUP` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `GROUPING` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `GROUPS` | 비예약 | 예약 | 예약 |  |
| `HANDLER` | 비예약 |  |  |  |
| `HAVING` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `HEADER` | 비예약 |  |  |  |
| `HEX` |  | 비예약 | 비예약 |  |
| `HIERARCHY` |  | 비예약 | 비예약 |  |
| `HOLD` | 비예약 | 예약 | 예약 |  |
| `HOUR` | 비예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `ID` |  | 비예약 | 비예약 |  |
| `IDENTITY` | 비예약 | 예약 | 예약 | 예약 |
| `IF` | 비예약 |  |  |  |
| `IGNORE` | 비예약, `AS` 필요 | 비예약 | 비예약 |  |
| `ILIKE` | 예약(함수나 타입은 될 수 있음) |  |  |  |
| `IMMEDIATE` | 비예약 | 비예약 | 비예약 | 예약 |
| `IMMEDIATELY` |  | 비예약 | 비예약 |  |
| `IMMUTABLE` | 비예약 |  |  |  |
| `IMPLEMENTATION` |  | 비예약 | 비예약 |  |
| `IMPLICIT` | 비예약 |  |  |  |
| `IMPORT` | 비예약 | 예약 | 예약 |  |
| `IN` | 예약 | 예약 | 예약 | 예약 |
| `INCLUDE` | 비예약 |  |  |  |
| `INCLUDING` | 비예약 | 비예약 | 비예약 |  |
| `INCREMENT` | 비예약 | 비예약 | 비예약 |  |
| `INDENT` | 비예약 | 비예약 | 비예약 |  |
| `INDEX` | 비예약 |  |  |  |
| `INDEXES` | 비예약 |  |  |  |
| `INDICATOR` |  | 예약 | 예약 | 예약 |
| `INHERIT` | 비예약 |  |  |  |
| `INHERITS` | 비예약 |  |  |  |
| `INITIAL` |  | 예약 | 예약 |  |
| `INITIALLY` | 예약 | 비예약 | 비예약 | 예약 |
| `INLINE` | 비예약 |  |  |  |
| `INNER` | 예약(함수나 타입은 될 수 있음) | 예약 | 예약 | 예약 |
| `INOUT` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `INPUT` | 비예약 | 비예약 | 비예약 | 예약 |
| `INSENSITIVE` | 비예약 | 예약 | 예약 | 예약 |
| `INSERT` | 비예약 | 예약 | 예약 | 예약 |
| `INSTANCE` |  | 비예약 | 비예약 |  |
| `INSTANTIABLE` |  | 비예약 | 비예약 |  |
| `INSTEAD` | 비예약 | 비예약 | 비예약 |  |
| `INT` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `INTEGER` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `INTEGRITY` |  | 비예약 | 비예약 |  |
| `INTERSECT` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `INTERSECTION` |  | 예약 | 예약 |  |
| `INTERVAL` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `INTO` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `INVOKER` | 비예약 | 비예약 | 비예약 |  |
| `IS` | 예약(함수나 타입은 될 수 있음) | 예약 | 예약 | 예약 |
| `ISNULL` | 예약(함수나 타입은 될 수 있음), `AS` 필요 |  |  |  |
| `ISOLATION` | 비예약 | 비예약 | 비예약 | 예약 |
| `JOIN` | 예약(함수나 타입은 될 수 있음) | 예약 | 예약 | 예약 |
| `JSON` | 비예약(함수나 타입은 될 수 없음) | 예약 |  |  |
| `JSON_ARRAY` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `JSON_ARRAYAGG` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `JSON_EXISTS` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `JSON_OBJECT` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `JSON_OBJECTAGG` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `JSON_QUERY` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `JSON_SCALAR` | 비예약(함수나 타입은 될 수 없음) | 예약 |  |  |
| `JSON_SERIALIZE` | 비예약(함수나 타입은 될 수 없음) | 예약 |  |  |
| `JSON_TABLE` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `JSON_TABLE_PRIMITIVE` |  | 예약 | 예약 |  |
| `JSON_VALUE` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `K` |  | 비예약 | 비예약 |  |
| `KEEP` | 비예약 | 비예약 | 비예약 |  |
| `KEY` | 비예약 | 비예약 | 비예약 | 예약 |
| `KEYS` | 비예약 | 비예약 | 비예약 |  |
| `KEY_MEMBER` |  | 비예약 | 비예약 |  |
| `KEY_TYPE` |  | 비예약 | 비예약 |  |
| `LABEL` | 비예약 |  |  |  |
| `LAG` |  | 예약 | 예약 |  |
| `LANGUAGE` | 비예약 | 예약 | 예약 | 예약 |
| `LARGE` | 비예약 | 예약 | 예약 |  |
| `LAST` | 비예약 | 비예약 | 비예약 | 예약 |
| `LAST_VALUE` |  | 예약 | 예약 |  |
| `LATERAL` | 예약 | 예약 | 예약 |  |
| `LEAD` |  | 예약 | 예약 |  |
| `LEADING` | 예약 | 예약 | 예약 | 예약 |
| `LEAKPROOF` | 비예약 |  |  |  |
| `LEAST` | 비예약(함수나 타입은 될 수 없음) | 예약 |  |  |
| `LEFT` | 예약(함수나 타입은 될 수 있음) | 예약 | 예약 | 예약 |
| `LENGTH` |  | 비예약 | 비예약 | 비예약 |
| `LEVEL` | 비예약 | 비예약 | 비예약 | 예약 |
| `LIBRARY` |  | 비예약 | 비예약 |  |
| `LIKE` | 예약(함수나 타입은 될 수 있음) | 예약 | 예약 | 예약 |
| `LIKE_REGEX` |  | 예약 | 예약 |  |
| `LIMIT` | 예약, `AS` 필요 | 비예약 | 비예약 |  |
| `LINK` |  | 비예약 | 비예약 |  |
| `LISTAGG` |  | 예약 | 예약 |  |
| `LISTEN` | 비예약 |  |  |  |
| `LN` |  | 예약 | 예약 |  |
| `LOAD` | 비예약 |  |  |  |
| `LOCAL` | 비예약 | 예약 | 예약 | 예약 |
| `LOCALTIME` | 예약 | 예약 | 예약 |  |
| `LOCALTIMESTAMP` | 예약 | 예약 | 예약 |  |
| `LOCATION` | 비예약 | 비예약 | 비예약 |  |
| `LOCATOR` |  | 비예약 | 비예약 |  |
| `LOCK` | 비예약 |  |  |  |
| `LOCKED` | 비예약 |  |  |  |
| `LOG` |  | 예약 | 예약 |  |
| `LOG10` |  | 예약 | 예약 |  |
| `LOGGED` | 비예약 |  |  |  |
| `LOWER` |  | 예약 | 예약 | 예약 |
| `LPAD` |  | 예약 |  |  |
| `LSN` | 비예약 |  |  |  |
| `LTRIM` |  | 예약 |  |  |
| `M` |  | 비예약 | 비예약 |  |
| `MAP` |  | 비예약 | 비예약 |  |
| `MAPPING` | 비예약 | 비예약 | 비예약 |  |
| `MATCH` | 비예약 | 예약 | 예약 | 예약 |
| `MATCHED` | 비예약 | 비예약 | 비예약 |  |
| `MATCHES` |  | 예약 | 예약 |  |
| `MATCH_NUMBER` |  | 예약 | 예약 |  |
| `MATCH_RECOGNIZE` |  | 예약 | 예약 |  |
| `MATERIALIZED` | 비예약 |  |  |  |
| `MAX` |  | 예약 | 예약 | 예약 |
| `MAXVALUE` | 비예약 | 비예약 | 비예약 |  |
| `MEASURES` |  | 비예약 | 비예약 |  |
| `MEMBER` |  | 예약 | 예약 |  |
| `MERGE` | 비예약 | 예약 | 예약 |  |
| `MERGE_ACTION` | 비예약(함수나 타입은 될 수 없음) |  |  |  |
| `MESSAGE_LENGTH` |  | 비예약 | 비예약 | 비예약 |
| `MESSAGE_OCTET_LENGTH` |  | 비예약 | 비예약 | 비예약 |
| `MESSAGE_TEXT` |  | 비예약 | 비예약 | 비예약 |
| `METHOD` | 비예약 | 예약 | 예약 |  |
| `MIN` |  | 예약 | 예약 | 예약 |
| `MINUTE` | 비예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `MINVALUE` | 비예약 | 비예약 | 비예약 |  |
| `MOD` |  | 예약 | 예약 |  |
| `MODE` | 비예약 |  |  |  |
| `MODIFIES` |  | 예약 | 예약 |  |
| `MODULE` |  | 예약 | 예약 | 예약 |
| `MONTH` | 비예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `MORE` |  | 비예약 | 비예약 | 비예약 |
| `MOVE` | 비예약 |  |  |  |
| `MULTISET` |  | 예약 | 예약 |  |
| `MUMPS` |  | 비예약 | 비예약 | 비예약 |
| `NAME` | 비예약 | 비예약 | 비예약 | 비예약 |
| `NAMES` | 비예약 | 비예약 | 비예약 | 예약 |
| `NAMESPACE` |  | 비예약 | 비예약 |  |
| `NATIONAL` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `NATURAL` | 예약(함수나 타입은 될 수 있음) | 예약 | 예약 | 예약 |
| `NCHAR` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `NCLOB` |  | 예약 | 예약 |  |
| `NESTED` | 비예약 | 비예약 | 비예약 |  |
| `NESTING` |  | 비예약 | 비예약 |  |
| `NEW` | 비예약 | 예약 | 예약 |  |
| `NEXT` | 비예약 | 비예약 | 비예약 | 예약 |
| `NFC` | 비예약 | 비예약 | 비예약 |  |
| `NFD` | 비예약 | 비예약 | 비예약 |  |
| `NFKC` | 비예약 | 비예약 | 비예약 |  |
| `NFKD` | 비예약 | 비예약 | 비예약 |  |
| `NIL` |  | 비예약 | 비예약 |  |
| `NO` | 비예약 | 예약 | 예약 | 예약 |
| `NONE` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `NORMALIZE` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `NORMALIZED` | 비예약 | 비예약 | 비예약 |  |
| `NOT` | 예약 | 예약 | 예약 | 예약 |
| `NOTHING` | 비예약 |  |  |  |
| `NOTIFY` | 비예약 |  |  |  |
| `NOTNULL` | 예약(함수나 타입은 될 수 있음), `AS` 필요 |  |  |  |
| `NOWAIT` | 비예약 |  |  |  |
| `NTH_VALUE` |  | 예약 | 예약 |  |
| `NTILE` |  | 예약 | 예약 |  |
| `NULL` | 예약 | 예약 | 예약 | 예약 |
| `NULLABLE` |  | 비예약 | 비예약 | 비예약 |
| `NULLIF` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `NULLS` | 비예약 | 비예약 | 비예약 |  |
| `NULL_ORDERING` |  | 비예약 | 비예약 |  |
| `NUMBER` |  | 비예약 | 비예약 | 비예약 |
| `NUMERIC` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `OBJECT` | 비예약 | 비예약 | 비예약 |  |
| `OBJECTS` | 비예약 |  |  |  |
| `OCCURRENCE` |  | 비예약 | 비예약 |  |
| `OCCURRENCES_REGEX` |  | 예약 | 예약 |  |
| `OCTETS` |  | 비예약 | 비예약 |  |
| `OCTET_LENGTH` |  | 예약 | 예약 | 예약 |
| `OF` | 비예약 | 예약 | 예약 | 예약 |
| `OFF` | 비예약 | 비예약 | 비예약 |  |
| `OFFSET` | 예약, `AS` 필요 | 예약 | 예약 |  |
| `OIDS` | 비예약 |  |  |  |
| `OLD` | 비예약 | 예약 | 예약 |  |
| `OMIT` | 비예약 | 예약 | 예약 |  |
| `ON` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `ONE` |  | 예약 | 예약 |  |
| `ONLY` | 예약 | 예약 | 예약 | 예약 |
| `OPEN` |  | 예약 | 예약 | 예약 |
| `OPERATOR` | 비예약 |  |  |  |
| `OPTION` | 비예약 | 비예약 | 비예약 | 예약 |
| `OPTIONS` | 비예약 | 비예약 | 비예약 |  |
| `OR` | 예약 | 예약 | 예약 | 예약 |
| `ORDER` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `ORDERING` |  | 비예약 | 비예약 |  |
| `ORDINALITY` | 비예약 | 비예약 | 비예약 |  |
| `OTHERS` | 비예약 | 비예약 | 비예약 |  |
| `OUT` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `OUTER` | 예약(함수나 타입은 될 수 있음) | 예약 | 예약 | 예약 |
| `OUTPUT` |  | 비예약 | 비예약 | 예약 |
| `OVER` | 비예약, `AS` 필요 | 예약 | 예약 |  |
| `OVERFLOW` |  | 비예약 | 비예약 |  |
| `OVERLAPS` | 예약(함수나 타입은 될 수 있음), `AS` 필요 | 예약 | 예약 | 예약 |
| `OVERLAY` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `OVERRIDING` | 비예약 | 비예약 | 비예약 |  |
| `OWNED` | 비예약 |  |  |  |
| `OWNER` | 비예약 |  |  |  |
| `P` |  | 비예약 | 비예약 |  |
| `PAD` |  | 비예약 | 비예약 | 예약 |
| `PARALLEL` | 비예약 |  |  |  |
| `PARAMETER` | 비예약 | 예약 | 예약 |  |
| `PARAMETER_MODE` |  | 비예약 | 비예약 |  |
| `PARAMETER_NAME` |  | 비예약 | 비예약 |  |
| `PARAMETER_​ORDINAL_​POSITION` |  | 비예약 | 비예약 |  |
| `PARAMETER_​SPECIFIC_​CATALOG` |  | 비예약 | 비예약 |  |
| `PARAMETER_​SPECIFIC_​NAME` |  | 비예약 | 비예약 |  |
| `PARAMETER_​SPECIFIC_​SCHEMA` |  | 비예약 | 비예약 |  |
| `PARSER` | 비예약 |  |  |  |
| `PARTIAL` | 비예약 | 비예약 | 비예약 | 예약 |
| `PARTITION` | 비예약 | 예약 | 예약 |  |
| `PASCAL` |  | 비예약 | 비예약 | 비예약 |
| `PASS` |  | 비예약 | 비예약 |  |
| `PASSING` | 비예약 | 비예약 | 비예약 |  |
| `PASSTHROUGH` |  | 비예약 | 비예약 |  |
| `PASSWORD` | 비예약 |  |  |  |
| `PAST` |  | 비예약 | 비예약 |  |
| `PATH` | 비예약 | 비예약 | 비예약 |  |
| `PATTERN` |  | 예약 | 예약 |  |
| `PER` |  | 예약 | 예약 |  |
| `PERCENT` |  | 예약 | 예약 |  |
| `PERCENTILE_CONT` |  | 예약 | 예약 |  |
| `PERCENTILE_DISC` |  | 예약 | 예약 |  |
| `PERCENT_RANK` |  | 예약 | 예약 |  |
| `PERIOD` | 비예약 | 예약 | 예약 |  |
| `PERMISSION` |  | 비예약 | 비예약 |  |
| `PERMUTE` |  | 비예약 | 비예약 |  |
| `PIPE` |  | 비예약 | 비예약 |  |
| `PLACING` | 예약 | 비예약 | 비예약 |  |
| `PLAN` | 비예약 | 비예약 | 비예약 |  |
| `PLANS` | 비예약 |  |  |  |
| `PLI` |  | 비예약 | 비예약 | 비예약 |
| `POLICY` | 비예약 |  |  |  |
| `PORTION` |  | 예약 | 예약 |  |
| `POSITION` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `POSITION_REGEX` |  | 예약 | 예약 |  |
| `POWER` |  | 예약 | 예약 |  |
| `PRECEDES` |  | 예약 | 예약 |  |
| `PRECEDING` | 비예약 | 비예약 | 비예약 |  |
| `PRECISION` | 비예약(함수나 타입은 될 수 없음), `AS` 필요 | 예약 | 예약 | 예약 |
| `PREPARE` | 비예약 | 예약 | 예약 | 예약 |
| `PREPARED` | 비예약 |  |  |  |
| `PRESERVE` | 비예약 | 비예약 | 비예약 | 예약 |
| `PREV` |  | 비예약 | 비예약 |  |
| `PRIMARY` | 예약 | 예약 | 예약 | 예약 |
| `PRIOR` | 비예약 | 비예약 | 비예약 | 예약 |
| `PRIVATE` |  | 비예약 | 비예약 |  |
| `PRIVILEGES` | 비예약 | 비예약 | 비예약 | 예약 |
| `PROCEDURAL` | 비예약 |  |  |  |
| `PROCEDURE` | 비예약 | 예약 | 예약 | 예약 |
| `PROCEDURES` | 비예약 |  |  |  |
| `PROGRAM` | 비예약 |  |  |  |
| `PRUNE` |  | 비예약 | 비예약 |  |
| `PTF` |  | 예약 | 예약 |  |
| `PUBLIC` |  | 비예약 | 비예약 | 예약 |
| `PUBLICATION` | 비예약 |  |  |  |
| `QUOTE` | 비예약 |  |  |  |
| `QUOTES` | 비예약 | 비예약 | 비예약 |  |
| `RANGE` | 비예약 | 예약 | 예약 |  |
| `RANK` |  | 예약 | 예약 |  |
| `READ` | 비예약 | 비예약 | 비예약 | 예약 |
| `READS` |  | 예약 | 예약 |  |
| `REAL` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `REASSIGN` | 비예약 |  |  |  |
| `RECOVERY` |  | 비예약 | 비예약 |  |
| `RECURSIVE` | 비예약 | 예약 | 예약 |  |
| `REF` | 비예약 | 예약 | 예약 |  |
| `REFERENCES` | 예약 | 예약 | 예약 | 예약 |
| `REFERENCING` | 비예약 | 예약 | 예약 |  |
| `REFRESH` | 비예약 |  |  |  |
| `REGR_AVGX` |  | 예약 | 예약 |  |
| `REGR_AVGY` |  | 예약 | 예약 |  |
| `REGR_COUNT` |  | 예약 | 예약 |  |
| `REGR_INTERCEPT` |  | 예약 | 예약 |  |
| `REGR_R2` |  | 예약 | 예약 |  |
| `REGR_SLOPE` |  | 예약 | 예약 |  |
| `REGR_SXX` |  | 예약 | 예약 |  |
| `REGR_SXY` |  | 예약 | 예약 |  |
| `REGR_SYY` |  | 예약 | 예약 |  |
| `REINDEX` | 비예약 |  |  |  |
| `RELATIVE` | 비예약 | 비예약 | 비예약 | 예약 |
| `RELEASE` | 비예약 | 예약 | 예약 |  |
| `RENAME` | 비예약 |  |  |  |
| `REPACK` | 비예약 |  |  |  |
| `REPEATABLE` | 비예약 | 비예약 | 비예약 | 비예약 |
| `REPLACE` | 비예약 |  |  |  |
| `REPLICA` | 비예약 |  |  |  |
| `REQUIRING` |  | 비예약 | 비예약 |  |
| `RESET` | 비예약 |  |  |  |
| `RESPECT` | 비예약, `AS` 필요 | 비예약 | 비예약 |  |
| `RESTART` | 비예약 | 비예약 | 비예약 |  |
| `RESTORE` |  | 비예약 | 비예약 |  |
| `RESTRICT` | 비예약 | 비예약 | 비예약 | 예약 |
| `RESULT` |  | 예약 | 예약 |  |
| `RETURN` | 비예약 | 예약 | 예약 |  |
| `RETURNED_CARDINALITY` |  | 비예약 | 비예약 |  |
| `RETURNED_LENGTH` |  | 비예약 | 비예약 | 비예약 |
| `RETURNED_​OCTET_​LENGTH` |  | 비예약 | 비예약 | 비예약 |
| `RETURNED_SQLSTATE` |  | 비예약 | 비예약 | 비예약 |
| `RETURNING` | 예약, `AS` 필요 | 비예약 | 비예약 |  |
| `RETURNS` | 비예약 | 예약 | 예약 |  |
| `REVOKE` | 비예약 | 예약 | 예약 | 예약 |
| `RIGHT` | 예약(함수나 타입은 될 수 있음) | 예약 | 예약 | 예약 |
| `ROLE` | 비예약 | 비예약 | 비예약 |  |
| `ROLLBACK` | 비예약 | 예약 | 예약 | 예약 |
| `ROLLUP` | 비예약 | 예약 | 예약 |  |
| `ROUTINE` | 비예약 | 비예약 | 비예약 |  |
| `ROUTINES` | 비예약 |  |  |  |
| `ROUTINE_CATALOG` |  | 비예약 | 비예약 |  |
| `ROUTINE_NAME` |  | 비예약 | 비예약 |  |
| `ROUTINE_SCHEMA` |  | 비예약 | 비예약 |  |
| `ROW` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `ROWS` | 비예약 | 예약 | 예약 | 예약 |
| `ROW_COUNT` |  | 비예약 | 비예약 | 비예약 |
| `ROW_NUMBER` |  | 예약 | 예약 |  |
| `RPAD` |  | 예약 |  |  |
| `RTRIM` |  | 예약 |  |  |
| `RULE` | 비예약 |  |  |  |
| `RUNNING` |  | 예약 | 예약 |  |
| `SAVEPOINT` | 비예약 | 예약 | 예약 |  |
| `SCALAR` | 비예약 | 비예약 | 비예약 |  |
| `SCALE` |  | 비예약 | 비예약 | 비예약 |
| `SCHEMA` | 비예약 | 비예약 | 비예약 | 예약 |
| `SCHEMAS` | 비예약 |  |  |  |
| `SCHEMA_NAME` |  | 비예약 | 비예약 | 비예약 |
| `SCOPE` |  | 예약 | 예약 |  |
| `SCOPE_CATALOG` |  | 비예약 | 비예약 |  |
| `SCOPE_NAME` |  | 비예약 | 비예약 |  |
| `SCOPE_SCHEMA` |  | 비예약 | 비예약 |  |
| `SCROLL` | 비예약 | 예약 | 예약 | 예약 |
| `SEARCH` | 비예약 | 예약 | 예약 |  |
| `SECOND` | 비예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `SECTION` |  | 비예약 | 비예약 | 예약 |
| `SECURITY` | 비예약 | 비예약 | 비예약 |  |
| `SEEK` |  | 예약 | 예약 |  |
| `SELECT` | 예약 | 예약 | 예약 | 예약 |
| `SELECTIVE` |  | 비예약 | 비예약 |  |
| `SELF` |  | 비예약 | 비예약 |  |
| `SEMANTICS` |  | 비예약 | 비예약 |  |
| `SENSITIVE` |  | 예약 | 예약 |  |
| `SEQUENCE` | 비예약 | 비예약 | 비예약 |  |
| `SEQUENCES` | 비예약 |  |  |  |
| `SERIALIZABLE` | 비예약 | 비예약 | 비예약 | 비예약 |
| `SERVER` | 비예약 | 비예약 | 비예약 |  |
| `SERVER_NAME` |  | 비예약 | 비예약 | 비예약 |
| `SESSION` | 비예약 | 비예약 | 비예약 | 예약 |
| `SESSION_USER` | 예약 | 예약 | 예약 | 예약 |
| `SET` | 비예약 | 예약 | 예약 | 예약 |
| `SETOF` | 비예약(함수나 타입은 될 수 없음) |  |  |  |
| `SETS` | 비예약 | 비예약 | 비예약 |  |
| `SHARE` | 비예약 |  |  |  |
| `SHOW` | 비예약 | 예약 | 예약 |  |
| `SIMILAR` | 예약(함수나 타입은 될 수 있음) | 예약 | 예약 |  |
| `SIMPLE` | 비예약 | 비예약 | 비예약 |  |
| `SIN` |  | 예약 | 예약 |  |
| `SINH` |  | 예약 | 예약 |  |
| `SIZE` |  | 비예약 | 비예약 | 예약 |
| `SKIP` | 비예약 | 예약 | 예약 |  |
| `SMALLINT` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `SNAPSHOT` | 비예약 |  |  |  |
| `SOME` | 예약 | 예약 | 예약 | 예약 |
| `SORT_DIRECTION` |  | 비예약 | 비예약 |  |
| `SOURCE` | 비예약 | 비예약 | 비예약 |  |
| `SPACE` |  | 비예약 | 비예약 | 예약 |
| `SPECIFIC` |  | 예약 | 예약 |  |
| `SPECIFICTYPE` |  | 예약 | 예약 |  |
| `SPECIFIC_NAME` |  | 비예약 | 비예약 |  |
| `SQL` | 비예약 | 예약 | 예약 | 예약 |
| `SQLCODE` |  |  |  | 예약 |
| `SQLERROR` |  |  |  | 예약 |
| `SQLEXCEPTION` |  | 예약 | 예약 |  |
| `SQLSTATE` |  | 예약 | 예약 | 예약 |
| `SQLWARNING` |  | 예약 | 예약 |  |
| `SQRT` |  | 예약 | 예약 |  |
| `STABLE` | 비예약 |  |  |  |
| `STANDALONE` | 비예약 | 비예약 | 비예약 |  |
| `START` | 비예약 | 예약 | 예약 |  |
| `STATE` |  | 비예약 | 비예약 |  |
| `STATEMENT` | 비예약 | 비예약 | 비예약 |  |
| `STATIC` |  | 예약 | 예약 |  |
| `STATISTICS` | 비예약 |  |  |  |
| `STDDEV_POP` |  | 예약 | 예약 |  |
| `STDDEV_SAMP` |  | 예약 | 예약 |  |
| `STDIN` | 비예약 |  |  |  |
| `STDOUT` | 비예약 |  |  |  |
| `STORAGE` | 비예약 |  |  |  |
| `STORED` | 비예약 |  |  |  |
| `STRICT` | 비예약 |  |  |  |
| `STRING` | 비예약 | 비예약 | 비예약 |  |
| `STRIP` | 비예약 | 비예약 | 비예약 |  |
| `STRUCTURE` |  | 비예약 | 비예약 |  |
| `STYLE` |  | 비예약 | 비예약 |  |
| `SUBCLASS_ORIGIN` |  | 비예약 | 비예약 | 비예약 |
| `SUBMULTISET` |  | 예약 | 예약 |  |
| `SUBSCRIPTION` | 비예약 |  |  |  |
| `SUBSET` |  | 예약 | 예약 |  |
| `SUBSTRING` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `SUBSTRING_REGEX` |  | 예약 | 예약 |  |
| `SUCCEEDS` |  | 예약 | 예약 |  |
| `SUM` |  | 예약 | 예약 | 예약 |
| `SUPPORT` | 비예약 |  |  |  |
| `SYMMETRIC` | 예약 | 예약 | 예약 |  |
| `SYSID` | 비예약 |  |  |  |
| `SYSTEM` | 비예약 | 예약 | 예약 |  |
| `SYSTEM_TIME` |  | 예약 | 예약 |  |
| `SYSTEM_USER` | 예약 | 예약 | 예약 | 예약 |
| `T` |  | 비예약 | 비예약 |  |
| `TABLE` | 예약 | 예약 | 예약 | 예약 |
| `TABLES` | 비예약 |  |  |  |
| `TABLESAMPLE` | 예약(함수나 타입은 될 수 있음) | 예약 | 예약 |  |
| `TABLESPACE` | 비예약 |  |  |  |
| `TABLE_NAME` |  | 비예약 | 비예약 | 비예약 |
| `TAN` |  | 예약 | 예약 |  |
| `TANH` |  | 예약 | 예약 |  |
| `TARGET` | 비예약 |  |  |  |
| `TEMP` | 비예약 |  |  |  |
| `TEMPLATE` | 비예약 |  |  |  |
| `TEMPORARY` | 비예약 | 비예약 | 비예약 | 예약 |
| `TEXT` | 비예약 |  |  |  |
| `THEN` | 예약 | 예약 | 예약 | 예약 |
| `THROUGH` |  | 비예약 | 비예약 |  |
| `TIES` | 비예약 | 비예약 | 비예약 |  |
| `TIME` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `TIMESTAMP` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `TIMEZONE_HOUR` |  | 예약 | 예약 | 예약 |
| `TIMEZONE_MINUTE` |  | 예약 | 예약 | 예약 |
| `TO` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `TOKEN` |  | 비예약 | 비예약 |  |
| `TOP_LEVEL_COUNT` |  | 비예약 | 비예약 |  |
| `TRAILING` | 예약 | 예약 | 예약 | 예약 |
| `TRANSACTION` | 비예약 | 비예약 | 비예약 | 예약 |
| `TRANSACTIONS_​COMMITTED` |  | 비예약 | 비예약 |  |
| `TRANSACTIONS_​ROLLED_​BACK` |  | 비예약 | 비예약 |  |
| `TRANSACTION_ACTIVE` |  | 비예약 | 비예약 |  |
| `TRANSFORM` | 비예약 | 비예약 | 비예약 |  |
| `TRANSFORMS` |  | 비예약 | 비예약 |  |
| `TRANSLATE` |  | 예약 | 예약 | 예약 |
| `TRANSLATE_REGEX` |  | 예약 | 예약 |  |
| `TRANSLATION` |  | 예약 | 예약 | 예약 |
| `TREAT` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `TRIGGER` | 비예약 | 예약 | 예약 |  |
| `TRIGGER_CATALOG` |  | 비예약 | 비예약 |  |
| `TRIGGER_NAME` |  | 비예약 | 비예약 |  |
| `TRIGGER_SCHEMA` |  | 비예약 | 비예약 |  |
| `TRIM` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `TRIM_ARRAY` |  | 예약 | 예약 |  |
| `TRUE` | 예약 | 예약 | 예약 | 예약 |
| `TRUNCATE` | 비예약 | 예약 | 예약 |  |
| `TRUSTED` | 비예약 |  |  |  |
| `TYPE` | 비예약 | 비예약 | 비예약 | 비예약 |
| `TYPES` | 비예약 |  |  |  |
| `UESCAPE` | 비예약 | 예약 | 예약 |  |
| `UNBOUNDED` | 비예약 | 비예약 | 비예약 |  |
| `UNCOMMITTED` | 비예약 | 비예약 | 비예약 | 비예약 |
| `UNCONDITIONAL` | 비예약 | 비예약 | 비예약 |  |
| `UNDER` |  | 비예약 | 비예약 |  |
| `UNENCRYPTED` | 비예약 |  |  |  |
| `UNION` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `UNIQUE` | 예약 | 예약 | 예약 | 예약 |
| `UNKNOWN` | 비예약 | 예약 | 예약 | 예약 |
| `UNLINK` |  | 비예약 | 비예약 |  |
| `UNLISTEN` | 비예약 |  |  |  |
| `UNLOGGED` | 비예약 |  |  |  |
| `UNMATCHED` |  | 비예약 | 비예약 |  |
| `UNNAMED` |  | 비예약 | 비예약 | 비예약 |
| `UNNEST` |  | 예약 | 예약 |  |
| `UNTIL` | 비예약 |  |  |  |
| `UNTYPED` |  | 비예약 | 비예약 |  |
| `UPDATE` | 비예약 | 예약 | 예약 | 예약 |
| `UPPER` |  | 예약 | 예약 | 예약 |
| `URI` |  | 비예약 | 비예약 |  |
| `USAGE` |  | 비예약 | 비예약 | 예약 |
| `USER` | 예약 | 예약 | 예약 | 예약 |
| `USER_​DEFINED_​TYPE_​CATALOG` |  | 비예약 | 비예약 |  |
| `USER_​DEFINED_​TYPE_​CODE` |  | 비예약 | 비예약 |  |
| `USER_​DEFINED_​TYPE_​NAME` |  | 비예약 | 비예약 |  |
| `USER_​DEFINED_​TYPE_​SCHEMA` |  | 비예약 | 비예약 |  |
| `USING` | 예약 | 예약 | 예약 | 예약 |
| `UTF16` |  | 비예약 | 비예약 |  |
| `UTF32` |  | 비예약 | 비예약 |  |
| `UTF8` |  | 비예약 | 비예약 |  |
| `VACUUM` | 비예약 |  |  |  |
| `VALID` | 비예약 | 비예약 | 비예약 |  |
| `VALIDATE` | 비예약 |  |  |  |
| `VALIDATOR` | 비예약 |  |  |  |
| `VALUE` | 비예약 | 예약 | 예약 | 예약 |
| `VALUES` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `VALUE_OF` |  | 예약 | 예약 |  |
| `VARBINARY` |  | 예약 | 예약 |  |
| `VARCHAR` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 | 예약 |
| `VARIADIC` | 예약 |  |  |  |
| `VARYING` | 비예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `VAR_POP` |  | 예약 | 예약 |  |
| `VAR_SAMP` |  | 예약 | 예약 |  |
| `VERBOSE` | 예약(함수나 타입은 될 수 있음) |  |  |  |
| `VERSION` | 비예약 | 비예약 | 비예약 |  |
| `VERSIONING` |  | 예약 | 예약 |  |
| `VIEW` | 비예약 | 비예약 | 비예약 | 예약 |
| `VIEWS` | 비예약 |  |  |  |
| `VIRTUAL` | 비예약 |  |  |  |
| `VOLATILE` | 비예약 |  |  |  |
| `WAIT` | 비예약 |  |  |  |
| `WHEN` | 예약 | 예약 | 예약 | 예약 |
| `WHENEVER` |  | 예약 | 예약 | 예약 |
| `WHERE` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `WHITESPACE` | 비예약 | 비예약 | 비예약 |  |
| `WIDTH_BUCKET` |  | 예약 | 예약 |  |
| `WINDOW` | 예약, `AS` 필요 | 예약 | 예약 |  |
| `WITH` | 예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `WITHIN` | 비예약, `AS` 필요 | 예약 | 예약 |  |
| `WITHOUT` | 비예약, `AS` 필요 | 예약 | 예약 |  |
| `WORK` | 비예약 | 비예약 | 비예약 | 예약 |
| `WRAPPER` | 비예약 | 비예약 | 비예약 |  |
| `WRITE` | 비예약 | 비예약 | 비예약 | 예약 |
| `XML` | 비예약 | 예약 | 예약 |  |
| `XMLAGG` |  | 예약 | 예약 |  |
| `XMLATTRIBUTES` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `XMLBINARY` |  | 예약 | 예약 |  |
| `XMLCAST` |  | 예약 | 예약 |  |
| `XMLCOMMENT` |  | 예약 | 예약 |  |
| `XMLCONCAT` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `XMLDECLARATION` |  | 비예약 | 비예약 |  |
| `XMLDOCUMENT` |  | 예약 | 예약 |  |
| `XMLELEMENT` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `XMLEXISTS` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `XMLFOREST` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `XMLITERATE` |  | 예약 | 예약 |  |
| `XMLNAMESPACES` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `XMLPARSE` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `XMLPI` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `XMLQUERY` |  | 예약 | 예약 |  |
| `XMLROOT` | 비예약(함수나 타입은 될 수 없음) |  |  |  |
| `XMLSCHEMA` |  | 비예약 | 비예약 |  |
| `XMLSERIALIZE` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `XMLTABLE` | 비예약(함수나 타입은 될 수 없음) | 예약 | 예약 |  |
| `XMLTEXT` |  | 예약 | 예약 |  |
| `XMLVALIDATE` |  | 예약 | 예약 |  |
| `YEAR` | 비예약, `AS` 필요 | 예약 | 예약 | 예약 |
| `YES` | 비예약 | 비예약 | 비예약 |  |
| `ZONE` | 비예약 | 비예약 | 비예약 | 예약 |
