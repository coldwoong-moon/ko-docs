<!-- 원문: https://www.postgresql.org/docs/19/unsupported-features-sql-standard.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# D.2. 지원하지 않는 기능 {#UNSUPPORTED-FEATURES-SQL-STANDARD}

SQL:2023에 정의된 다음 기능은 PostgreSQL의 이번 릴리스에 구현되어 있지 않습니다. 몇몇 경우에는 동등한 기능을 사용할 수 있습니다.

| 식별자 | Core 여부 | 설명 | 설명 |
| --- | --- | --- | --- |
| B011 |  | 임베디드 Ada |  |
| B013 |  | 임베디드 COBOL |  |
| B014 |  | 임베디드 Fortran |  |
| B015 |  | 임베디드 MUMPS |  |
| B016 |  | 임베디드 Pascal |  |
| B017 |  | 임베디드 PL/I |  |
| B030 |  | 향상된 동적 SQL |  |
| B031 |  | 기본 동적 SQL |  |
| B032 |  | 확장 동적 SQL |  |
| B033 |  | 타입이 지정되지 않은 SQL 호출 함수 인수 |  |
| B034 |  | 커서 어트리뷰트의 동적 지정 |  |
| B035 |  | 비확장 디스크립터 이름 |  |
| B036 |  | 입력 문 기술(describe) |  |
| B041 |  | 임베디드 SQL 예외 선언에 대한 확장 |  |
| B051 |  | 향상된 실행 권한 |  |
| B111 |  | 모듈 언어 Ada |  |
| B112 |  | 모듈 언어 C |  |
| B113 |  | 모듈 언어 COBOL |  |
| B114 |  | 모듈 언어 Fortran |  |
| B115 |  | 모듈 언어 MUMPS |  |
| B116 |  | 모듈 언어 Pascal |  |
| B117 |  | 모듈 언어 PL/I |  |
| B121 |  | 루틴 언어 Ada |  |
| B122 |  | 루틴 언어 C |  |
| B123 |  | 루틴 언어 COBOL |  |
| B124 |  | 루틴 언어 Fortran |  |
| B125 |  | 루틴 언어 MUMPS |  |
| B126 |  | 루틴 언어 Pascal |  |
| B127 |  | 루틴 언어 PL/I |  |
| B200 |  | 다형성 테이블 함수 |  |
| B201 |  | 둘 이상의 PTF 제네릭 테이블 매개변수 |  |
| B202 |  | PTF 공동 파티셔닝 |  |
| B203 |  | 둘 이상의 공동 파티션 지정 |  |
| B204 |  | PRUNE WHEN EMPTY |  |
| B205 |  | 통과(pass-through) 열 |  |
| B206 |  | PTF 디스크립터 매개변수 |  |
| B207 |  | 파티셔닝의 교차 곱 |  |
| B208 |  | PTF 구성 요소 프로시저 인터페이스 |  |
| B209 |  | PTF 확장 이름 |  |
| B211 |  | 모듈 언어 Ada: VARCHAR 및 NUMERIC 지원 |  |
| B221 |  | 루틴 언어 Ada: VARCHAR 및 NUMERIC 지원 |  |
| F054 |  | DATE 타입 우선순위 목록의 TIMESTAMP |  |
| F120 |  | GET DIAGNOSTICS 문 |  |
| F121 |  | 기본 진단 관리 |  |
| F122 |  | 향상된 진단 관리 |  |
| F123 |  | 모든 진단 |  |
| F124 |  | SET TRANSACTION 문: DIAGNOSTICS SIZE 절 |  |
| F263 |  | 단순 CASE 표현식의 쉼표로 구분된 술어 |  |
| F291 |  | UNIQUE 술어 |  |
| F301 |  | 쿼리 표현식의 CORRESPONDING |  |
| F403 |  | 파티션된 조인 테이블 |  |
| F451 |  | 문자 집합 정의 |  |
| F461 |  | 이름 있는 문자 집합 |  |
| F521 |  | 단언(assertion) |  |
| F671 |  | CHECK 제약 조건의 서브쿼리 | 의도적으로 생략됨 |
| F673 |  | CHECK 제약 조건에서 SQL 데이터를 읽는 루틴 호출 |  |
| F693 |  | SQL 세션 및 클라이언트 모듈 콜레이션 |  |
| F695 |  | 변환 지원 |  |
| F696 |  | 추가 변환 문서 |  |
| F721 |  | 지연 가능한 제약 조건 | 외래 키와 고유 키만 |
| F741 |  | 참조 MATCH 타입 | partial match는 아직 없음 |
| F812 |  | 기본 플래깅 |  |
| F813 |  | 확장 플래깅 |  |
| F821 |  | 로컬 테이블 참조 |  |
| F831 |  | 전체 커서 업데이트 |  |
| F832 |  | 업데이트 가능한 스크롤 가능 커서 |  |
| F833 |  | 업데이트 가능한 정렬된 커서 |  |
| F841 |  | LIKE_REGEX 술어 | regexp_like() 사용 고려 |
| F842 |  | OCCURRENCES_REGEX 함수 | regexp_matches() 사용 고려 |
| F843 |  | POSITION_REGEX 함수 | regexp_instr() 사용 고려 |
| F844 |  | SUBSTRING_REGEX 함수 | regexp_substr() 사용 고려 |
| F845 |  | TRANSLATE_REGEX 함수 | regexp_replace() 사용 고려 |
| F846 |  | 정규 표현식 연산자의 옥텟 지원 |  |
| F847 |  | 상수가 아닌 정규 표현식 |  |
| F866 |  | FETCH FIRST 절: PERCENT 옵션 |  |
| R010 |  | 행 패턴 인식: FROM 절 |  |
| R020 |  | 행 패턴 인식: WINDOW 절 |  |
| R030 |  | 행 패턴 인식: 전체 집계 지원 |  |
| S011 | Core | 고유(distinct) 데이터 타입 |  |
| S011-01 | Core | USER_DEFINED_TYPES 뷰 |  |
| S023 |  | 기본 구조화된 타입 |  |
| S024 |  | 향상된 구조화된 타입 |  |
| S025 |  | 최종(final) 구조화된 타입 |  |
| S026 |  | 자기 참조 구조화된 타입 |  |
| S027 |  | 특정 메서드 이름으로 메서드 생성 |  |
| S028 |  | 순서를 바꿀 수 있는 UDT 옵션 목록 |  |
| S041 |  | 기본 참조 타입 |  |
| S043 |  | 향상된 참조 타입 |  |
| S051 |  | 타입으로 테이블 생성 | 부분적으로 지원됨 |
| S081 |  | 하위 테이블 |  |
| S091 |  | 기본 배열 지원 | 부분적으로 지원됨 |
| S093 |  | 고유 타입의 배열 |  |
| S094 |  | 참조 타입의 배열 |  |
| S097 |  | 배열 요소 할당 |  |
| S151 |  | 타입 술어 | pg_typeof() 참조 |
| S161 |  | 서브타입 취급(treatment) |  |
| S162 |  | 참조에 대한 서브타입 취급 |  |
| S202 |  | 멀티셋에 대한 SQL 호출 루틴 |  |
| S231 |  | 구조화된 타입 로케이터 |  |
| S232 |  | 배열 로케이터 |  |
| S233 |  | 멀티셋 로케이터 |  |
| S241 |  | 변환(transform) 함수 |  |
| S242 |  | ALTER TRANSFORM 문 |  |
| S251 |  | 사용자 정의 순서 |  |
| S261 |  | 특정 타입 메서드 |  |
| S271 |  | 기본 멀티셋 지원 |  |
| S272 |  | 사용자 정의 타입의 멀티셋 |  |
| S274 |  | 참조 타입의 멀티셋 |  |
| S275 |  | 고급 멀티셋 지원 |  |
| S281 |  | 중첩된 컬렉션 타입 |  |
| S291 |  | 전체 행에 대한 고유 제약 조건 |  |
| S401 |  | 배열 타입 기반의 고유 타입 |  |
| S402 |  | 멀티셋 타입 기반의 고유 타입 |  |
| S403 |  | ARRAY_MAX_CARDINALITY |  |
| T011 |  | 정보 스키마의 타임스탬프 |  |
| T021 |  | BINARY 및 VARBINARY 데이터 타입 |  |
| T022 |  | BINARY 및 VARBINARY 데이터 타입에 대한 고급 지원 |  |
| T023 |  | 복합 바이너리 리터럴 |  |
| T024 |  | 바이너리 리터럴의 공백 |  |
| T039 |  | CLOB 로케이터: 유지 불가능 |  |
| T040 |  | CLOB 연결 |  |
| T041 |  | 기본 LOB 데이터 타입 지원 |  |
| T042 |  | 확장 LOB 데이터 타입 지원 |  |
| T043 |  | 승수 T |  |
| T044 |  | 승수 P |  |
| T045 |  | BLOB 데이터 타입 |  |
| T046 |  | CLOB 데이터 타입 |  |
| T047 |  | BLOB에 대한 POSITION, OCTET_LENGTH, TRIM, SUBSTRING |  |
| T048 |  | BLOB 연결 |  |
| T049 |  | BLOB 로케이터: 유지 불가능 |  |
| T050 |  | CLOB에 대한 POSITION, CHAR_LENGTH, OCTET_LENGTH, LOWER, TRIM, UPPER, SUBSTRING |  |
| T051 |  | 행 타입 |  |
| T053 |  | 모든 필드 참조에 대한 명시적 별칭 |  |
| T062 |  | 문자 길이 단위 |  |
| T076 |  | DECFLOAT 데이터 타입 |  |
| T101 |  | 향상된 null 가능성 판단 |  |
| T111 |  | 업데이트 가능한 조인, 합집합, 열 |  |
| T175 |  | 생성된 열 | 대부분 지원됨 |
| T176 |  | 시퀀스 생성기 지원 | NEXT VALUE FOR를 제외하고 지원됨 |
| T180 |  | 시스템 버전 관리 테이블 |  |
| T181 |  | 애플리케이션 시간 기간 테이블 |  |
| T200 |  | 트리거 DDL | 비슷하지만 완전히 호환되지는 않음 |
| T211 |  | 기본 트리거 기능 |  |
| T218 |  | 같은 이벤트에 대한 여러 트리거를 생성된 순서대로 실행 | 의도적으로 생략됨 |
| T231 |  | 민감한(sensitive) 커서 |  |
| T251 |  | SET TRANSACTION 문: LOCAL 옵션 |  |
| T262 |  | 다중 서버 트랜잭션 |  |
| T272 |  | 향상된 세이브포인트 관리 |  |
| T301 |  | 함수적 종속성 | 부분적으로 지원됨 |
| T321 | Core | 기본 SQL 호출 루틴 | 부분적으로 지원됨 |
| T322 |  | 선언된 데이터 타입 어트리뷰트 |  |
| T324 |  | SQL 루틴에 대한 명시적 보안 |  |
| T326 |  | 테이블 함수 |  |
| T471 |  | 결과 집합 반환 값 |  |
| T472 |  | DESCRIBE CURSOR |  |
| T495 |  | 데이터 변경과 검색의 결합 | 다른 구문 |
| T502 |  | 기간 술어 |  |
| T511 |  | 트랜잭션 횟수 |  |
| T522 |  | SQL 호출 프로시저의 IN 매개변수에 대한 기본값 | 호출에서 DEFAULT 키워드를 제외하고 지원됨 |
| T561 |  | 유지 가능한 로케이터 |  |
| T571 |  | 배열을 반환하는 외부 SQL 호출 함수 |  |
| T572 |  | 멀티셋을 반환하는 외부 SQL 호출 함수 |  |
| T601 |  | 로컬 커서 참조 |  |
| T618 |  | NTH_VALUE 함수 | 함수는 있지만 일부 옵션이 없음 |
| T619 |  | 중첩된 윈도 함수 |  |
| T625 |  | LISTAGG |  |
| T641 |  | 여러 열 할당 | 일부 구문 변형만 지원됨 |
| T652 |  | SQL 루틴의 SQL 동적 문 |  |
| T654 |  | 외부 루틴의 SQL 동적 문 |  |
| T801 |  | JSON 데이터 타입 |  |
| T802 |  | 향상된 JSON 데이터 타입 |  |
| T824 |  | JSON_TABLE: 특정 PLAN 절 |  |
| T838 |  | JSON_TABLE: PLAN DEFAULT 절 |  |
| T839 |  | 날짜/시간과 문자열 사이의 형식 지정 캐스트 |  |
| T860 |  | SQL/JSON 단순화된 접근자: 열 참조만 |  |
| T861 |  | SQL/JSON 단순화된 접근자: 대소문자를 구분하는 JSON 멤버 접근자 |  |
| T862 |  | SQL/JSON 단순화된 접근자: 와일드카드 멤버 접근자 |  |
| T863 |  | SQL/JSON 단순화된 접근자: 작은따옴표 문자열 리터럴을 멤버 접근자로 사용 |  |
| T864 |  | SQL/JSON 단순화된 접근자 |  |
| T881 |  | 순서 지정 작업의 JSON | jsonb 사용, 부분적으로 지원됨 |
| T882 |  | 멀티셋 요소 그룹화 작업의 JSON |  |
| M001 |  | 데이터링크 |  |
| M002 |  | SQL/CLI를 통한 데이터링크 |  |
| M003 |  | 임베디드 SQL을 통한 데이터링크 |  |
| M004 |  | 외부 데이터 지원 | 부분적으로 지원됨 |
| M005 |  | 외부 스키마 지원 |  |
| M006 |  | GetSQLString 루틴 |  |
| M007 |  | TransmitRequest |  |
| M009 |  | GetOpts 및 GetStatistics 루틴 |  |
| M010 |  | 외부 데이터 래퍼 지원 | 다른 API |
| M011 |  | Ada를 통한 데이터링크 |  |
| M012 |  | C를 통한 데이터링크 |  |
| M013 |  | COBOL을 통한 데이터링크 |  |
| M014 |  | Fortran을 통한 데이터링크 |  |
| M015 |  | M을 통한 데이터링크 |  |
| M016 |  | Pascal을 통한 데이터링크 |  |
| M017 |  | PL/I를 통한 데이터링크 |  |
| M018 |  | Ada의 외부 데이터 래퍼 인터페이스 루틴 |  |
| M019 |  | C의 외부 데이터 래퍼 인터페이스 루틴 | 다른 API |
| M020 |  | COBOL의 외부 데이터 래퍼 인터페이스 루틴 |  |
| M021 |  | Fortran의 외부 데이터 래퍼 인터페이스 루틴 |  |
| M022 |  | MUMPS의 외부 데이터 래퍼 인터페이스 루틴 |  |
| M023 |  | Pascal의 외부 데이터 래퍼 인터페이스 루틴 |  |
| M024 |  | PL/I의 외부 데이터 래퍼 인터페이스 루틴 |  |
| M030 |  | SQL 서버 외부 데이터 지원 |  |
| M031 |  | 외부 데이터 래퍼 일반 루틴 |  |
| X012 |  | XML 타입의 멀티셋 |  |
| X013 |  | XML 타입의 고유 타입 |  |
| X015 |  | XML 타입의 필드 |  |
| X025 |  | XMLCast |  |
| X030 |  | XMLDocument |  |
| X065 |  | XMLParse: 바이너리 문자열 입력과 CONTENT 옵션 |  |
| X066 |  | XMLParse: 바이너리 문자열 입력과 DOCUMENT 옵션 |  |
| X068 |  | XMLSerialize: BOM |  |
| X073 |  | XMLSerialize: 바이너리 문자열 직렬화와 CONTENT 옵션 |  |
| X074 |  | XMLSerialize: 바이너리 문자열 직렬화와 DOCUMENT 옵션 |  |
| X075 |  | XMLSerialize: 바이너리 문자열 직렬화 |  |
| X076 |  | XMLSerialize: VERSION |  |
| X077 |  | XMLSerialize: 명시적 ENCODING 옵션 |  |
| X078 |  | XMLSerialize: 명시적 XML 선언 |  |
| X080 |  | XML 발행의 네임스페이스 |  |
| X081 |  | 쿼리 수준 XML 네임스페이스 선언 |  |
| X082 |  | DML의 XML 네임스페이스 선언 |  |
| X083 |  | DDL의 XML 네임스페이스 선언 |  |
| X084 |  | 복합 문의 XML 네임스페이스 선언 |  |
| X085 |  | 미리 정의된 네임스페이스 접두사 |  |
| X086 |  | XMLTable의 XML 네임스페이스 선언 |  |
| X091 |  | XML content 술어 |  |
| X096 |  | XMLExists | XPath 1.0만 |
| X100 |  | XML에 대한 호스트 언어 지원: CONTENT 옵션 |  |
| X101 |  | XML에 대한 호스트 언어 지원: DOCUMENT 옵션 |  |
| X110 |  | XML에 대한 호스트 언어 지원: VARCHAR 매핑 |  |
| X111 |  | XML에 대한 호스트 언어 지원: CLOB 매핑 |  |
| X112 |  | XML에 대한 호스트 언어 지원: BLOB 매핑 |  |
| X113 |  | XML에 대한 호스트 언어 지원: STRIP WHITESPACE 옵션 |  |
| X114 |  | XML에 대한 호스트 언어 지원: PRESERVE WHITESPACE 옵션 |  |
| X131 |  | 쿼리 수준 XMLBINARY 절 |  |
| X132 |  | DML의 XMLBINARY 절 |  |
| X133 |  | DDL의 XMLBINARY 절 |  |
| X134 |  | 복합 문의 XMLBINARY 절 |  |
| X135 |  | 서브쿼리의 XMLBINARY 절 |  |
| X141 |  | IS VALID 술어: 데이터 기반 사례 |  |
| X142 |  | IS VALID 술어: ACCORDING TO 절 |  |
| X143 |  | IS VALID 술어: ELEMENT 절 |  |
| X144 |  | IS VALID 술어: 스키마 위치 |  |
| X145 |  | 검사 제약 조건 밖의 IS VALID 술어 |  |
| X151 |  | IS VALID 술어: DOCUMENT 옵션 사용 |  |
| X152 |  | IS VALID 술어: CONTENT 옵션 사용 |  |
| X153 |  | IS VALID 술어: SEQUENCE 옵션 사용 |  |
| X155 |  | IS VALID 술어: ELEMENT 절 없는 NAMESPACE |  |
| X157 |  | IS VALID 술어: ELEMENT 절이 있는 NO NAMESPACE |  |
| X160 |  | 등록된 XML 스키마에 대한 기본 정보 스키마 |  |
| X161 |  | 등록된 XML 스키마에 대한 고급 정보 스키마 |  |
| X170 |  | XML null 처리 옵션 |  |
| X171 |  | NIL ON NO CONTENT 옵션 |  |
| X181 |  | XML(DOCUMENT(UNTYPED)) 타입 |  |
| X182 |  | XML(DOCUMENT(ANY)) 타입 |  |
| X190 |  | XML(SEQUENCE) 타입 |  |
| X191 |  | XML(DOCUMENT(XMLSCHEMA)) 타입 |  |
| X192 |  | XML(CONTENT(XMLSCHEMA)) 타입 |  |
| X200 |  | XMLQuery |  |
| X201 |  | XMLQuery: RETURNING CONTENT |  |
| X202 |  | XMLQuery: RETURNING SEQUENCE |  |
| X203 |  | XMLQuery: 컨텍스트 항목 전달 |  |
| X204 |  | XMLQuery: XQuery 변수 초기화 |  |
| X205 |  | XMLQuery: EMPTY ON EMPTY 옵션 |  |
| X206 |  | XMLQuery: NULL ON EMPTY 옵션 |  |
| X211 |  | XML 1.1 지원 |  |
| X222 |  | XML 전달 메커니즘 BY REF | 파서는 BY REF를 받아들이지만 무시함. 전달은 항상 BY VALUE임 |
| X231 |  | XML(CONTENT(UNTYPED)) 타입 |  |
| X232 |  | XML(CONTENT(ANY)) 타입 |  |
| X241 |  | XML 발행의 RETURNING CONTENT |  |
| X242 |  | XML 발행의 RETURNING SEQUENCE |  |
| X251 |  | XML(DOCUMENT(UNTYPED)) 타입의 영구 XML 값 |  |
| X252 |  | XML(DOCUMENT(ANY)) 타입의 영구 XML 값 |  |
| X253 |  | XML(CONTENT(UNTYPED)) 타입의 영구 XML 값 |  |
| X254 |  | XML(CONTENT(ANY)) 타입의 영구 XML 값 |  |
| X255 |  | XML(SEQUENCE) 타입의 영구 XML 값 |  |
| X256 |  | XML(DOCUMENT(XMLSCHEMA)) 타입의 영구 XML 값 |  |
| X257 |  | XML(CONTENT(XMLSCHEMA)) 타입의 영구 XML 값 |  |
| X260 |  | XML 타입: ELEMENT 절 |  |
| X261 |  | XML 타입: ELEMENT 절 없는 NAMESPACE |  |
| X263 |  | XML 타입: ELEMENT 절이 있는 NO NAMESPACE |  |
| X264 |  | XML 타입: 스키마 위치 |  |
| X271 |  | XMLValidate: 데이터 기반 사례 |  |
| X272 |  | XMLValidate: ACCORDING TO 절 |  |
| X273 |  | XMLValidate: ELEMENT 절 |  |
| X274 |  | XMLValidate: 스키마 위치 |  |
| X281 |  | DOCUMENT 옵션을 사용하는 XMLValidate |  |
| X282 |  | CONTENT 옵션을 사용하는 XMLValidate |  |
| X283 |  | SEQUENCE 옵션을 사용하는 XMLValidate |  |
| X284 |  | XMLValidate: ELEMENT 절 없는 NAMESPACE |  |
| X286 |  | XMLValidate: ELEMENT 절이 있는 NO NAMESPACE |  |
| X300 |  | XMLTable | XPath 1.0만 |
| X305 |  | XMLTable: XQuery 변수 초기화 |  |
