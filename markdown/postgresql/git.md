<!-- 원문: https://www.postgresql.org/docs/19/git.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# I.1. Git으로 소스 가져오기 {#GIT}

Git을 사용하면 전체 코드 저장소의 사본을 로컬 머신에 만들게 되므로, 오프라인에서도 모든 이력과 브랜치에 접근할 수 있습니다. 이는 패치를 개발하거나 테스트하는 가장 빠르고 유연한 방법입니다.

**Git**

1.  설치된 Git이 필요하며, [https://git-scm.com](https://git-scm.com)에서 받을 수 있습니다. 많은 시스템에는 최신 버전의 Git이 이미 기본으로 설치되어 있거나 패키지 배포 시스템에서 제공됩니다.

2.  Git 저장소를 사용하기 시작하려면 공식 미러를 복제합니다.

    ```text
    git clone https://git.postgresql.org/git/postgresql.git
    ```

    이 명령은 전체 저장소를 로컬 머신에 복사하므로, 특히 인터넷 연결이 느리면 완료하는 데 시간이 걸릴 수 있습니다. 파일은 현재 디렉터리의 새 하위 디렉터리 `postgresql`에 저장됩니다.

3.  시스템의 최신 업데이트를 받고 싶을 때마다 `cd`로 저장소에 들어가 다음을 실행합니다.

    ```text
    git fetch
    ```

Git은 단순히 소스를 가져오는 것보다 훨씬 많은 일을 할 수 있습니다. 자세한 내용은 Git man 페이지를 참고하거나 [https://git-scm.com](https://git-scm.com)의 웹사이트를 참고하세요.
