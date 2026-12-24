<!-- 원문: https://docs.docker.com/accounts/organization/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 조직 계정

Docker 조직은 하나의 네임스페이스 아래에 구성원과 저장소를 두는 공유 작업 공간입니다. 조직 소유자는 멤버십, 접근 권한, 보안을 관리합니다.

## 조직 구조

조직 소유자는 구성원, 저장소, 그리고 조직 내 구성원을 묶는 팀으로 이루어진 조직을 관리합니다.

다음 다이어그램은 이 계층 구조를 보여 줍니다.

```mermaid title="Organization structure"
flowchart TB
  oo(("Organization owners")) -.->|"manage"| org
  subgraph org["Organization"]
    direction TB
    m(("Members"))
    subgraph t["Teams (optional)"]
      tm(("Members"))
    end
    r[("Repositories")]
  end
  style org fill:#3b82f622,stroke:#3b82f6
  style t stroke-dasharray: 5 5
```

### 소유자

조직 소유자는 조직을 관리합니다. 구성원을 초대하고, 역할을 할당하고, 팀과 저장소를 관리합니다.

조직에는 여러 소유자가 있을 수 있습니다. 모든 소유자는 미리 정의된 동일한 권한을 가집니다. 다른 역할과 권한은 [역할 및 권한](../../security/roles-and-permissions/index.md)을 참고하세요.

### 구성원

구성원은 조직에 초대된 Docker 사용자입니다. 조직 소유자가 각 구성원에게 역할을 할당하며, 이 역할이 조직 전체의 접근 권한을 결정합니다.

### 팀

팀은 선택 사항입니다. 구성원을 묶어 여러 사람에게 한 번에 저장소 접근 권한을 부여할 수 있게 합니다. 여러 구성원에게 같은 저장소가 필요할 때 팀을 사용하세요. 구성원은 팀에 참여하지 않고도 조직에 속할 수 있습니다.

조직 전체에 배포하려면 [Docker 계획 및 배포](setup/rollout.md)부터 시작하세요. 지속적인 멤버십과 권한 결정에는 [사용자 접근 계획 및 유지 관리](manage/user-access.md)를 활용하세요.

## 다음 단계

조직을 관리하는 방법은 다음 절에서 알아보세요.

- [조직 설정](setup/index.md): 조직을 만들고, 온보딩하고, 구성합니다.
- [조직 관리](manage/index.md): 구성원, 팀, 시트, 제품 접근을 관리합니다.
- [활동 로그](activity-logs.md): 조직과 저장소 전반의 구성원 활동을 검토합니다.
- [인사이트](insights.md): 조직의 구성원이 Docker를 어떻게 사용하는지 확인합니다.
- [보안](../../security/index.md): 관리자를 위한 보안 기능을 살펴봅니다.
