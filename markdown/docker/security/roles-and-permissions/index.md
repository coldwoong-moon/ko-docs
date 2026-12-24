<!-- 원문: https://docs.docker.com/security/roles-and-permissions/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 조직 역할과 권한

**대상:** 관리자

역할은 구성원이 Docker 조직에서 할 수 있는 작업을 결정합니다. 사용자를 초대하거나 팀을 만들 때 저장소, 팀, 조직 설정에 대한 권한을 부여하는 역할을 할당합니다.

Docker는 두 가지 역할 유형을 제공합니다. 사용자와 팀에는 핵심 역할이나 사용자 지정 역할 중 하나만 할당되며, 둘 다 할당되지는 않습니다.

## 핵심 역할

핵심 역할(core role)은 Docker에 내장된 Member, Editor, Owner 역할입니다. 권한은 미리 정의되어 있습니다. Docker의 권한 집합이 조직의 요구 사항에 맞으면 핵심 역할을 사용하세요.

## 사용자 지정 역할

사용자 지정 역할은 결제나 팀 관리 같은 개별 권한을 선택해 만드는 권한 집합입니다. 핵심 역할이 제공하지 않는 조합이 필요할 때 사용자 지정 역할을 사용하세요. 예를 들어 결제 관리자나 보안 감사자를 위해, 또는 최소 권한 접근을 부여하려는 경우에 사용자 지정 역할을 만들 수 있습니다.

사용자 지정 역할에는 Docker Business 구독이 필요합니다.

## 역할과 팀 권한

역할은 조직 전체에 적용됩니다. 팀 권한은 특정 저장소에 적용됩니다. 두 시스템은 함께 작동합니다. 사용자의 역할은 조직 전체 접근 권한을 설정하고, 팀 멤버십은 개별 저장소로 접근 권한을 확장할 수 있습니다.

## 다음 단계

- [핵심 역할](core-roles.md): 내장된 Member, Editor, Owner 역할의 권한을 비교합니다.
- [사용자 지정 역할](custom-roles/index.md): 조직의 접근 제어 요구 사항에 맞는 권한 집합을 만듭니다.
- [사용자 지정 역할 권한](https://docs.docker.com/security/roles-and-permissions/custom-roles/permissions-reference/): 사용자 지정 역할에 할당할 수 있는 모든 권한을 살펴봅니다.
