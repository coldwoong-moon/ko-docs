<!-- 원문: https://www.postgresql.org/docs/19/triggers.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 37장. 트리거 {#TRIGGERS}

이 장에서는 트리거 함수를 작성하는 것에 관한 일반적인 정보를 제공합니다. 트리거 함수는 PL/pgSQL([41장](plpgsql.md)), PL/Tcl([42장](https://www.postgresql.org/docs/19/pltcl.html)), PL/Perl([43장](https://www.postgresql.org/docs/19/plperl.html)), PL/Python([44장](https://www.postgresql.org/docs/19/plpython.html))을 포함하여 사용할 수 있는 대부분의 절차적 언어로 작성할 수 있습니다. 이 장을 읽은 후에는 선호하는 절차적 언어에 관한 장을 참고하여 그 언어로 트리거를 작성하는 언어별 세부 사항을 알아보세요.

C로 트리거 함수를 작성할 수도 있지만, 대부분의 사람은 절차적 언어 가운데 하나를 사용하는 것이 더 쉽다고 느낍니다. 현재 일반 SQL 함수 언어로는 트리거 함수를 작성할 수 없습니다.

**목차**

-   [37.1. 트리거 동작 개요](trigger-definition.md)
-   [37.2. 데이터 변경의 가시성](trigger-datachanges.md)
-   [37.3. C로 트리거 함수 작성](trigger-interface.md)
-   [37.4. 완전한 트리거 예제](trigger-example.md)
