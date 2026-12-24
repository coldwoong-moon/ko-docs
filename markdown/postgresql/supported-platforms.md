<!-- 원문: https://www.postgresql.org/docs/19/supported-platforms.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 17.6. 지원되는 플랫폼 {#SUPPORTED-PLATFORMS}

어떤 플랫폼(즉 CPU 아키텍처와 운영 체제의 조합)에서 작동하기 위한 대비가 코드에 포함되어 있고, 최근에 그 플랫폼에서 빌드되고 회귀 테스트를 통과하는 것이 확인되었다면, PostgreSQL 개발 커뮤니티는 그 플랫폼을 지원되는 것으로 간주합니다. 현재 플랫폼 호환성 테스트는 대부분 [PostgreSQL 빌드 팜](https://buildfarm.postgresql.org/)의 테스트 머신이 자동으로 수행합니다. 빌드 팜에 포함되어 있지 않지만 코드가 작동하거나 작동하게 만들 수 있는 플랫폼에서 PostgreSQL을 사용하는 데 관심이 있다면, 지속적인 호환성을 보장할 수 있도록 빌드 팜 멤버 머신을 설정하기를 강력히 권합니다.

일반적으로 PostgreSQL은 x86, PowerPC, S/390, SPARC, ARM, MIPS, RISC-V CPU 아키텍처에서 작동할 것으로 기대할 수 있으며, 해당하는 경우 빅 엔디언, 리틀 엔디언, 32비트, 64비트 변형도 포함됩니다.

PostgreSQL은 Linux, Windows, FreeBSD, OpenBSD, NetBSD, DragonFlyBSD, macOS, AIX, Solaris, illumos 운영 체제의 현재 버전에서 작동할 것으로 기대할 수 있습니다. 다른 Unix 계열 시스템에서도 작동할 수 있지만 현재 테스트하고 있지 않습니다. 대부분의 경우 해당 운영 체제가 지원하는 모든 CPU 아키텍처에서 작동합니다. 특히 오래된 시스템을 사용한다면 아래 [17.7절](installation-platform-notes.md)에 해당 운영 체제에 관한 정보가 있는지 살펴보세요.

최근 빌드 팜 결과에 따라 지원되는 것으로 알려진 플랫폼에서 설치 문제가 발생하면 [pgsql-bugs@lists.postgresql.org](mailto:pgsql-bugs@lists.postgresql.org)로 보고해 주세요. PostgreSQL을 새로운 플랫폼으로 이식하는 데 관심이 있다면 [pgsql-hackers@lists.postgresql.org](mailto:pgsql-hackers@lists.postgresql.org)가 이를 논의하기에 적절한 곳입니다.

과거 버전의 PostgreSQL 또는 POSTGRES는 Alpha, Itanium, M32R, M68K, M88K, NS32K, PA-RISC, SuperH, VAX 등의 CPU 아키텍처와 4.3BSD, BEOS, BSD/OS, DG/UX, Dynix, HP-UX, IRIX, NeXTSTEP, QNX, SCO, SINIX, Sprite, SunOS, Tru64 UNIX, ULTRIX 등의 운영 체제에서도 실행되었습니다.
