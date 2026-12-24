<!-- 원문: https://www.postgresql.org/docs/19/plpython.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 44장. PL/Python: Python 절차적 언어 {#PLPYTHON}

PL/Python 절차적 언어를 사용하면 PostgreSQL 함수와 프로시저를 [Python 언어](https://www.python.org)로 작성할 수 있습니다.

특정 데이터베이스에 PL/Python을 설치하려면 `CREATE EXTENSION plpython3u`를 사용하세요.

!!! tip "Tip"

    언어를 `template1`에 설치하면 이후에 생성되는 모든 데이터베이스에 그 언어가 자동으로 설치됩니다.

PL/Python은 "신뢰할 수 없는" 언어로만 사용할 수 있습니다. 즉 사용자가 이 언어에서 할 수 있는 일을 제한하는 방법을 제공하지 않으며, 그래서 이름이 `plpython3u`입니다. Python에서 안전한 실행 메커니즘이 개발되면 앞으로 신뢰할 수 있는 변형인 `plpython`이 제공될 수 있습니다. 신뢰할 수 없는 PL/Python으로 작성한 함수는 데이터베이스 관리자로 로그인한 사용자가 할 수 있는 모든 일을 할 수 있으므로, 함수 작성자는 함수를 원치 않는 일을 하는 데 사용할 수 없도록 주의해야 합니다. `plpython3u`와 같은 신뢰할 수 없는 언어로는 슈퍼유저만 함수를 생성할 수 있습니다.

!!! note "Note"

    소스 패키지 사용자는 설치 과정에서 PL/Python 빌드를 특별히 활성화해야 합니다. (자세한 내용은 설치 지침을 참고하세요.) 바이너리 패키지 사용자는 별도의 하위 패키지에서 PL/Python을 찾을 수 있습니다.

**목차**

-   [44.1. PL/Python 함수](plpython-funcs.md)
-   [44.2. 데이터 값](plpython-data.md)
    -   [44.2.1. 데이터 타입 매핑](plpython-data.md#PLPYTHON-DATA-TYPE-MAPPING)
    -   [44.2.2. 널, None](plpython-data.md#PLPYTHON-DATA-NULL)
    -   [44.2.3. 배열, 리스트](plpython-data.md#PLPYTHON-ARRAYS)
    -   [44.2.4. 복합 타입](plpython-data.md#PLPYTHON-DATA-COMPOSITE-TYPES)
    -   [44.2.5. 집합 반환 함수](plpython-data.md#PLPYTHON-DATA-SET-RETURNING-FUNCS)
-   [44.3. 데이터 공유하기](plpython-sharing.md)
-   [44.4. 익명 코드 블록](plpython-do.md)
-   [44.5. 트리거 함수](plpython-trigger.md)
-   [44.6. 이벤트 트리거 함수](plpython-event-trigger.md)
-   [44.7. 데이터베이스 접근](plpython-database.md)
    -   [44.7.1. 데이터베이스 접근 함수](plpython-database.md#PLPYTHON-DATABASE-ACCESS-FUNCS)
    -   [44.7.2. 오류 포착](plpython-database.md#PLPYTHON-TRAPPING)
-   [44.8. 명시적 서브트랜잭션](plpython-subtransaction.md)
    -   [44.8.1. 서브트랜잭션 컨텍스트 관리자](plpython-subtransaction.md#PLPYTHON-SUBTRANSACTION-CONTEXT-MANAGERS)
-   [44.9. 트랜잭션 관리](plpython-transactions.md)
-   [44.10. 유틸리티 함수](plpython-util.md)
-   [44.11. Python 2와 Python 3](plpython-python23.md)
-   [44.12. 환경 변수](plpython-envar.md)
