<!-- 원문: https://www.postgresql.org/docs/19/postgres-user.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 18.1. PostgreSQL 사용자 계정 {#POSTGRES-USER}

외부에서 접근할 수 있는 모든 서버 데몬과 마찬가지로, PostgreSQL도 별도의 사용자 계정으로 실행하는 것이 바람직합니다. 이 사용자 계정은 서버가 관리하는 데이터만 소유해야 하며, 다른 데몬과 공유해서는 안 됩니다. (예를 들어 `nobody` 사용자를 사용하는 것은 좋지 않은 생각입니다.) 특히 서버 프로세스가 침해되더라도 PostgreSQL 실행 파일을 수정할 수 없도록, 이 사용자 계정이 해당 실행 파일을 소유하지 않게 하는 것이 바람직합니다.

미리 패키징된 PostgreSQL 버전은 일반적으로 패키지를 설치하는 동안 적절한 사용자 계정을 자동으로 만듭니다.

시스템에 Unix 사용자 계정을 추가하려면 `useradd` 또는 `adduser` 명령을 찾아보세요. 사용자 이름으로는 postgres를 자주 사용하며 이 책 전체에서도 그렇게 가정하지만, 원한다면 다른 이름을 사용해도 됩니다.
