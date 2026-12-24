<!-- 원문: https://www.postgresql.org/docs/19/contrib-prog.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 부록 G. 추가로 제공되는 프로그램 {#CONTRIB-PROG}

이 부록과 앞의 부록에는 PostgreSQL 배포판의 `contrib` 디렉터리에 있는 모듈에 관한 정보가 들어 있습니다. `contrib` 부분 전반에 관한 자세한 정보와, 특히 `contrib`에 있는 서버 확장과 플러그인에 관한 자세한 정보는 [부록 F](contrib.md)를 참고하세요.

이 부록은 `contrib`에 있는 유틸리티 프로그램을 다룹니다. 소스에서 설치하든 패키징 시스템으로 설치하든, 설치하고 나면 PostgreSQL 설치 위치의 `bin` 디렉터리에 있으며 다른 프로그램과 마찬가지로 사용할 수 있습니다.

**목차**

-   [G.1. 클라이언트 애플리케이션](contrib-prog-client.md)
    -   [oid2name](oid2name.md): PostgreSQL 데이터 디렉터리의 OID와 파일 노드를 확인합니다
    -   [vacuumlo](vacuumlo.md): PostgreSQL 데이터베이스에서 고아가 된 대형 객체를 제거합니다
-   [G.2. 서버 애플리케이션](contrib-prog-server.md)
