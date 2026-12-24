<!-- 원문: https://docs.docker.com/ai-governance/organization/audit/configure/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 감사 전달 구성

**구독:** AI Governance<br>
**대상:** 관리자

Docker가 조직의 감사 레코드를 전달할 위치를 구성하고, 누가 이 설정을 변경했는지 검토합니다. 레코드는 각 호스트의 로컬 디스크, Docker Cloud 또는 둘 다에 전달할 수 있습니다. 두 전달 모드의 차이는 [전달 모드](index.md#delivery-modes)를 참고하세요.

## 시작하기 전에

조직에 다음이 필요합니다.

- Docker [AI Governance 요금제](../../../subscription-billing/plans/ai-governance.md)
- 조직 소유자 접근 권한 또는 AI Governance 감사 권한이 있는 [사용자 지정 역할](../../../security/roles-and-permissions/custom-roles/index.md)

## 전달 구성하기

감사 전달을 구성하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. **AI Platform** > **Audit logs**로 이동합니다.
1. **Audit delivery**를 엽니다.
1. 전달 모드를 하나 또는 둘 다 선택합니다.

    - **Local disk**는 각 호스트의 JSON Lines 파일에 감사 레코드를 씁니다.
    - **Docker Cloud**는 호스팅된 검색, CSV 내보내기, SIEM 전달을 위해 감사 레코드를 Docker Cloud에 저장합니다.

1. 변경 사항을 저장합니다.

클라우드 전달은 기본적으로 켜져 있습니다. 단, 호스팅된 감사 로그가 제공되기 전에 로컬 감사 로깅을 사용하던 조직은 예외입니다. 이러한 조직은 소유자가 켤 때까지 클라우드 전달이 꺼진 상태로 시작합니다. 레코드를 호스트에만 보관하려면 **Docker Cloud**를 끄고 **Local disk**를 켜 두세요.

**Audit delivery** 페이지에는 Docker Cloud가 감사 레코드를 보존하는 기간이 표시됩니다.

## 전달 변경 기록 검토하기

Docker는 조직의 감사 전달 설정에 대한 모든 변경을 기록합니다. 각 항목에는 변경한 사람, 변경 시각, 변경 전후의 값이 표시됩니다. 이 기록을 사용해 구성 변경을 감사하고 전달 모드가 언제 수정되었는지 확인하세요.

기록을 검토하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. **AI Platform** > **Audit logs**로 이동합니다.
1. **History**를 엽니다.
