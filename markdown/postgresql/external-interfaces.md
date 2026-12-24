<!-- 원문: https://www.postgresql.org/docs/19/external-interfaces.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# H.1. 클라이언트 인터페이스 {#EXTERNAL-INTERFACES}

기본 PostgreSQL 배포판에는 클라이언트 인터페이스가 두 개만 포함되어 있습니다.

-   [libpq](libpq.md)는 주요 C 언어 인터페이스이고 다른 많은 클라이언트 인터페이스가 이를 기반으로 만들어졌기 때문에 포함되어 있습니다.

-   [ECPG](ecpg.md)는 서버 측 SQL 문법에 의존하므로 PostgreSQL 자체의 변경에 민감하기 때문에 포함되어 있습니다.

그 밖의 모든 언어 인터페이스는 외부 프로젝트이며 별도로 배포됩니다. [언어 인터페이스 목록](https://wiki.postgresql.org/wiki/List_of_drivers)은 PostgreSQL 위키에서 관리합니다. 이러한 패키지 중 일부는 PostgreSQL과 같은 라이선스로 배포되지 않는다는 점에 유의하세요. 라이선스 조건을 포함하여 각 언어 인터페이스에 대한 자세한 내용은 해당 웹사이트와 문서를 참고하세요.

[https://wiki.postgresql.org/wiki/List_of_drivers](https://wiki.postgresql.org/wiki/List_of_drivers)
