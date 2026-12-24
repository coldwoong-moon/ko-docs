<!-- 원문: https://www.postgresql.org/docs/19/plpython-envar.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 44.12. 환경 변수 {#PLPYTHON-ENVAR}

Python 인터프리터가 받아들이는 환경 변수 중 일부는 PL/Python의 동작에 영향을 주는 데도 사용할 수 있습니다. 이 환경 변수는 시작 스크립트 등에서 메인 PostgreSQL 서버 프로세스의 환경에 설정해야 합니다. 사용할 수 있는 환경 변수는 Python 버전에 따라 다르며, 자세한 내용은 Python 문서를 참고하세요. 이 글을 쓰는 시점에는 적절한 Python 버전을 사용한다고 가정하면 다음 환경 변수가 PL/Python에 영향을 줍니다.

-   `PYTHONHOME`

-   `PYTHONPATH`

-   `PYTHONY2K`

-   `PYTHONOPTIMIZE`

-   `PYTHONDEBUG`

-   `PYTHONVERBOSE`

-   `PYTHONCASEOK`

-   `PYTHONDONTWRITEBYTECODE`

-   `PYTHONIOENCODING`

-   `PYTHONUSERBASE`

-   `PYTHONHASHSEED`

(`python` man 페이지에 나열된 환경 변수 중 일부가 명령줄 인터프리터에서만 효과가 있고 내장된 Python 인터프리터에서는 효과가 없는 것은 PL/Python이 제어할 수 없는 Python 구현 세부 사항으로 보입니다.)
