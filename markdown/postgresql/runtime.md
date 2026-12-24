<!-- 원문: https://www.postgresql.org/docs/19/runtime.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 18장. 서버 설정과 운영 {#RUNTIME}

이 장에서는 데이터베이스 서버를 설정하고 실행하는 방법과, 서버가 운영 체제와 상호 작용하는 방식을 설명합니다.

이 장의 안내는 추가 인프라 없이 순수한 PostgreSQL을 사용한다고 가정합니다. 예를 들어 앞 장들의 안내에 따라 소스에서 빌드한 것이 그렇습니다. 미리 패키징되었거나 공급업체가 제공한 PostgreSQL 버전을 사용한다면, 패키지 제작자가 시스템의 관례에 맞추어 데이터베이스 서버를 설치하고 시작하는 특별한 방법을 마련해 두었을 가능성이 큽니다. 자세한 내용은 패키지 수준의 문서를 참고하세요.

**목차**

-   [18.1. PostgreSQL 사용자 계정](postgres-user.md)
-   [18.2. 데이터베이스 클러스터 생성](creating-cluster.md)
    -   [18.2.1. 보조 파일 시스템 사용](creating-cluster.md#CREATING-CLUSTER-MOUNT-POINTS)
    -   [18.2.2. 파일 시스템](creating-cluster.md#CREATING-CLUSTER-FILESYSTEM)
-   [18.3. 데이터베이스 서버 시작](server-start.md)
    -   [18.3.1. 서버 시작 실패](server-start.md#SERVER-START-FAILURES)
    -   [18.3.2. 클라이언트 연결 문제](server-start.md#CLIENT-CONNECTION-PROBLEMS)
-   [18.4. 커널 리소스 관리](kernel-resources.md)
    -   [18.4.1. 공유 메모리와 세마포어](kernel-resources.md#SYSVIPC)
    -   [18.4.2. systemd RemoveIPC](kernel-resources.md#SYSTEMD-REMOVEIPC)
    -   [18.4.3. 리소스 제한](kernel-resources.md#KERNEL-RESOURCES-LIMITS)
    -   [18.4.4. Linux 메모리 오버커밋](kernel-resources.md#LINUX-MEMORY-OVERCOMMIT)
    -   [18.4.5. Linux 대형 페이지](kernel-resources.md#LINUX-HUGE-PAGES)
-   [18.5. 서버 종료](server-shutdown.md)
-   [18.6. PostgreSQL 클러스터 업그레이드](upgrading.md)
    -   [18.6.1. pg_dumpall을 사용한 데이터 업그레이드](upgrading.md#UPGRADING-VIA-PGDUMPALL)
    -   [18.6.2. pg_upgrade를 사용한 데이터 업그레이드](upgrading.md#UPGRADING-VIA-PG-UPGRADE)
    -   [18.6.3. 복제를 사용한 데이터 업그레이드](upgrading.md#UPGRADING-VIA-REPLICATION)
-   [18.7. 서버 스푸핑 방지](preventing-server-spoofing.md)
-   [18.8. 암호화 옵션](encryption-options.md)
-   [18.9. SSL을 사용한 안전한 TCP/IP 연결](ssl-tcp.md)
    -   [18.9.1. 기본 설정](ssl-tcp.md#SSL-SETUP)
    -   [18.9.2. OpenSSL 구성](ssl-tcp.md#SSL-OPENSSL-CONFIG)
    -   [18.9.3. 클라이언트 인증서 사용](ssl-tcp.md#SSL-CLIENT-CERTIFICATES)
    -   [18.9.4. SSL 서버 파일 사용](ssl-tcp.md#SSL-SERVER-FILES)
    -   [18.9.5. 인증서 생성](ssl-tcp.md#SSL-CERTIFICATE-CREATION)
    -   [18.9.6. SNI 구성](ssl-tcp.md#SSL-SNI)
-   [18.10. GSSAPI 암호화를 사용한 안전한 TCP/IP 연결](gssapi-enc.md)
    -   [18.10.1. 기본 설정](gssapi-enc.md#GSSAPI-SETUP)
-   [18.11. SSH 터널을 사용한 안전한 TCP/IP 연결](ssh-tunnels.md)
-   [18.12. Windows에서 이벤트 로그 등록](event-log-registration.md)
