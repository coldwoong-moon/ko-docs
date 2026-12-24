<!-- 원문: https://docs.docker.com/accounts/company/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 회사 계정

**구독:** Business<br>
**대상:** 관리자

회사는 여러 Docker 조직의 로그인과 관리를 구성하는 곳입니다.

!!! tip "Tip"

    Docker Business 구독이 있는 조직 소유자는 [Docker Home](https://app.docker.com/)에서 [회사를 생성](new-company.md)할 수 있습니다.

## 회사 구조

회사는 소속 조직의 상위에 있으며, 회사 소유자에게 회사 안의 모든 조직에 대한 전체 관리 권한을 부여합니다.

다음 다이어그램은 이 계층 구조를 보여 줍니다.

```mermaid title="Company structure"
flowchart TB
  co(("Company owners")) -.->|"manage"| C
  subgraph C["Company"]
    direction TB
    subgraph O1["Organization A"]
      direction TB
      m1(("Members"))
      r1[("Repositories")]
    end
    subgraph O2["Organization B"]
      direction TB
      m2(("Members"))
      r2[("Repositories")]
    end
    O1 ~~~ O2
  end
  style C fill:#3b82f622,stroke:#3b82f6
```

## 회사로 할 수 있는 일

회사를 생성하면 다음과 같은 일을 할 수 있습니다.

- 회사 안의 모든 조직을 한곳에서 관리합니다.
- 회사 안의 모든 조직에 적용할 싱글 사인온(SSO)과 SCIM(System for Cross-domain Identity Management)을 한 번에 구성합니다.
- 조직마다 도메인을 확인하는 대신 회사 수준에서 한 번만 확인합니다. 도메인의 자동 프로비저닝을 켤 때 새 사용자가 참여할 조직을 선택합니다.
- 모든 조직의 구성원과 초대를 하나의 목록에서 보고, 그 목록을 CSV로 내보냅니다.

회사 소유자는 최대 10명까지 지정할 수 있습니다. 회사 소유자는 조직의 구성원이기도 할 때만 구매한 시트를 차지합니다. 조직 구성원이 아닌 회사 소유자는 시트를 차지하지 않습니다.

## 다음 단계

회사를 설정한 다음 아래 페이지를 참고해 구성원과 접근 권한을 관리하세요.

- [회사 설정하기](new-company.md): 회사를 생성하고, 구성원을 초대하고, 조직을 추가하고, 소유자를 관리합니다.
- [회사 관리하기](manage.md): 역할을 변경하고, 사용자를 제거하고, 구성원 목록을 내보냅니다.
- [SSO와 SCIM 구성하기](../../security/authentication/single-sign-on/index.md): 회사의 싱글 사인온과 SCIM 프로비저닝을 설정합니다.
- [도메인 관리](../../security/provisioning/domain-management.md): 회사의 도메인을 추가하고 확인합니다.
- [FAQ](../../faqs/accounts.md): 회사에 관해 자주 묻는 질문을 살펴봅니다.
