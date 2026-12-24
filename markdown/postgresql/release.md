<!-- 원문: https://www.postgresql.org/docs/19/release.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 부록 E. 릴리스 노트 {#RELEASE}

릴리스 노트에는 각 PostgreSQL 릴리스의 중요한 변경 사항이 들어 있으며, 주요 기능과 마이그레이션 문제를 맨 위에 나열합니다. 릴리스 노트에는 소수의 사용자에게만 영향을 주는 변경 사항이나 내부적이어서 사용자에게 보이지 않는 변경 사항은 들어 있지 않습니다. 예를 들어 최적화기는 거의 모든 릴리스에서 개선되지만, 사용자는 보통 이러한 개선을 단순히 쿼리가 더 빨라진 것으로 느낍니다.

각 릴리스의 전체 변경 목록은 릴리스별 [Git](git.md) 로그를 보면 얻을 수 있습니다. [`pgsql-committers` 이메일 목록](https://www.postgresql.org/list/pgsql-committers/)에도 모든 소스 코드 변경이 기록됩니다. 특정 파일의 변경 사항을 보여 주는 [웹 인터페이스](https://git.postgresql.org/gitweb/?p=postgresql.git;a=summary)도 있습니다.

각 항목 옆에 나오는 이름은 해당 항목의 주요 개발자를 나타냅니다. 물론 모든 변경에는 커뮤니티 토론과 패치 검토가 따르므로, 각 항목은 진정한 커뮤니티의 노력입니다.

<a id="RELEASE-COMMIT-LINKS"></a>릴리스 노트의 절 표시(§)는 릴리스 노트 항목을 담당하는 주요 git 커밋 메시지와 소스 트리 변경을 보여 주는 [gitweb](https://git.postgresql.org/gitweb/?p=postgresql.git) 페이지로 연결됩니다. 표시되지 않은 추가 git 커밋이 있을 수 있습니다.

**목차**

-   [E.1. 릴리스 19](release-19.md)
    -   [E.1.1. 개요](release-19.md#RELEASE-19-HIGHLIGHTS)
    -   [E.1.2. 버전 19로 마이그레이션](release-19.md#RELEASE-19-MIGRATION)
    -   [E.1.3. 변경 사항](release-19.md#RELEASE-19-CHANGES)
    -   [E.1.4. 감사의 말](release-19.md#RELEASE-19-ACKNOWLEDGEMENTS)
-   [E.2. 이전 릴리스](release-prior.md)
