<!-- 원문: https://www.postgresql.org/docs/19/xplang.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 40장. 절차적 언어 {#XPLANG}

PostgreSQL에서는 SQL과 C 외의 다른 언어로도 사용자 정의 함수를 작성할 수 있습니다. 이런 다른 언어를 통틀어 *절차적 언어*(PL)라고 합니다. 절차적 언어로 작성한 함수의 경우, 데이터베이스 서버에는 함수의 소스 텍스트를 해석하는 방법에 관한 내장 지식이 없습니다. 대신 그 작업은 언어의 세부 사항을 아는 특수한 핸들러에 전달됩니다. 핸들러는 파싱, 구문 분석, 실행 등의 모든 작업을 직접 수행할 수도 있고, PostgreSQL과 프로그래밍 언어의 기존 구현 사이의 "접착제" 역할을 할 수도 있습니다. 핸들러 자체는 다른 C 함수와 마찬가지로 공유 객체로 컴파일되어 필요할 때 로드되는 C 언어 함수입니다.

현재 표준 PostgreSQL 배포판에서는 네 가지 절차적 언어 PL/pgSQL([41장](plpgsql.md)), PL/Tcl([42장](https://www.postgresql.org/docs/19/pltcl.html)), PL/Perl([43장](https://www.postgresql.org/docs/19/plperl.html)), PL/Python([44장](https://www.postgresql.org/docs/19/plpython.html))을 사용할 수 있습니다. 핵심 배포판에 포함되지 않은 추가 절차적 언어도 있습니다. [부록 H](https://www.postgresql.org/docs/19/external-projects.html)에 이를 찾는 방법에 관한 정보가 있습니다. 또한 사용자가 다른 언어를 정의할 수도 있습니다. 새 절차적 언어 개발의 기초는 [57장](https://www.postgresql.org/docs/19/plhandler.html)에서 다룹니다.

**목차**

-   [40.1. 절차적 언어 설치하기](xplang-install.md)
