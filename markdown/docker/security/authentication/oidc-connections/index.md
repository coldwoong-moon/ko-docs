<!-- 원문: https://docs.docker.com/security/authentication/oidc-connections/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OIDC 연결 개요

**구독:** Team, Business<br>
**대상:** 관리자

OIDC 연결은 Docker와 신뢰할 수 있는 서드파티 사이에 신뢰 관계를 만들어 수명이 긴 자격 증명을 관리하지 않아도 되게 합니다. OIDC 연결을 생성하면 Docker는 Docker 리소스에 대한 세분화된 접근 권한을 부여할 수 있는 다른 공급업체와 수명이 짧은 토큰을 교환합니다.

## OIDC 연결의 작동 방식

OIDC 연결은 OpenID Connect(OIDC) 표준을 따릅니다. 신뢰 관계를 수립하려면 연결을 생성하고, 워크플로를 구성하고, 테스트해야 합니다. 즉 연결이란 워크플로가 가리키는, Docker Home에 있는 이름이 지정된 신뢰 관계입니다. 예를 들어 Docker와 GitHub 사이의 신뢰 관계는 다음 단계를 따릅니다.

- GitHub가 워크플로 실행에 대한 JWT ID 토큰을 발급합니다.
- 인증 중에 Docker는 다음을 수행합니다.

    - GitHub의 공개 키 레지스트리로 토큰을 검증합니다.
    - [Docker Home](https://app.docker.com/)에서 생성한 규칙 세트와 주체 클레임을 대조합니다.

- GitHub Action이 Docker에 로그인하고 리소스에 접근할 수 있도록 Docker가 액세스 토큰을 반환합니다.

OIDC 워크플로에서 생성되고 교환되는 모든 토큰은 수명이 짧으며 워크플로별로 발급됩니다.

OIDC 연결과 조직 액세스 토큰의 비교는 [액세스 토큰](../../access-tokens/index.md)을 참고하세요.

## 연결 한도

조직이 보유할 수 있는 OIDC 연결 수는 구독에 따라 다릅니다.

| 구독 | 최대 OIDC 연결 수 |
| :----------- | :----------------------- |
| Team         | 10                       |
| [Docker-Sponsored Open Source](../../../docker-hub/repos/manage/trusted-content/dsos-program.md) | 10 |
| Business     | 100                      |

활성 연결과 비활성화된 연결은 한도에 포함되지만 삭제된 연결은 포함되지 않습니다. 조직이 한도에 도달하면 **Create OIDC connection** 버튼이 비활성화됩니다. 연결을 더 생성하려면 필요 없는 연결을 삭제하세요.

각 연결에는 규칙 세트를 최대 5개까지 둘 수 있습니다. [규칙 세트](rulesets-claims.md#rulesets)를 참고하세요.

## 다음 단계

- [OIDC 연결 생성하기](create-manage.md)
- [OIDC 규칙 세트와 주체 클레임](rulesets-claims.md)
- [OIDC 연결 문제 해결하기](troubleshoot.md)
