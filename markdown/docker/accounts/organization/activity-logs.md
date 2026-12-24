<!-- 원문: https://docs.docker.com/accounts/organization/activity-logs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 활동 로그

**구독:** Team, Business<br>
**대상:** 관리자

활동 로그는 Docker Home에서 일어난 조직과 저장소 변경 사항을 시간순 목록으로 보여 줍니다. 무엇이 언제 변경되었고 누가 변경했는지 확인할 때 사용합니다.

조직 소유자와, **View activity logs** 권한이 포함된 사용자 지정 역할을 가진 구성원이 활동 로그를 열 수 있습니다.

!!! tip "Tip"

    활동 로그는 AI Governance 정책과 설정 변경을 포함해 조직과 저장소에 대한 관리자 감사 추적으로 사용합니다. 정책 결정이나 샌드박스 세션 같은 강제 적용 이벤트는 [AI Governance 감사 로그](../../ai-governance/organization/audit/index.md)를 참고하세요.

## 활동 로그에 접근하기

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. **Activity**를 선택합니다.

활동 로그를 프로그래밍 방식으로 조회하려면 Docker Hub API의 [감사 로그 엔드포인트](https://docs.docker.com/reference/api/hub/latest/#tag-audit-logs)를 사용합니다. 이 API는 최근 3개월의 이벤트를 요청당 최대 31일분까지 반환합니다.

### 날짜로 필터링하기

기본적으로 **Activity** 페이지에는 최근 7일간의 이벤트가 표시됩니다. Docker Home은 활동 로그를 90일 동안 보관하며, 한 번에 최대 30일분을 조회할 수 있습니다.

1. **Activity** 페이지에서 **Date range** 필드를 선택합니다.
1. **Today**, **Yesterday**, **This week**, **This month**, **Last 7 days**, **Last 30 days** 같은 사전 설정을 선택하거나 시작 날짜와 종료 날짜를 입력합니다.

달력에서는 종료 날짜 이전 30일 안의 날짜를 선택할 수 있습니다. 90일 보존 기간 안에서 더 이전 기간을 보려면 필드에 시작 날짜와 종료 날짜를 입력합니다.

로그가 갱신되어 해당 기간에 발생한 활동만 표시됩니다.

### 유형으로 필터링하기

한 가지 범주의 이벤트만 표시하려면 다음과 같이 합니다.

1. **Activity** 페이지에서 **All activities** 드롭다운을 열고 범주를 선택합니다.

    - **Organization**: 조직 관리 이벤트
    - **Repository**: 조직에 속한 모든 저장소의 이벤트
    - **Enterprise**: 회사 설정의 구성 이벤트
    - **Billing**: 구독 변경 이벤트
    - **OIDC**: OIDC 설정 이벤트
    - **Offload**: Docker Offload 사용량
    - **Governance**: AI Governance의 관리자 구성 이벤트

1. 선택 사항입니다. **All Actions** 드롭다운에서 해당 범주에 속한 특정 이벤트 유형을 선택합니다.

### 내보내기

**Activity** 페이지에서 활동 로그를 CSV 파일로 내려받으려면 다음과 같이 합니다.

1. 선택 사항입니다. 날짜 범위나 활동 유형 필터를 적용합니다. 내보낸 파일에는 현재 필터와 일치하는 이벤트만 포함됩니다.
1. 날짜 범위 옆에 있는 내보내기 아이콘을 선택합니다.

## 활동 로그 이벤트 레퍼런스

??? note "Organization"

    다음 표는 팀, 구성원, SSO 도메인, 액세스 토큰, 사용자 지정 역할에 관한 조직 이벤트를 정리한 것입니다.

    | 이벤트 | 설명 |
    |:------|:------------|
    | Team Created | 팀이 생성됨 |
    | Team Updated | 팀이 수정됨 |
    | Team Deleted | 팀이 삭제됨 |
    | Team Member Added | 팀에 구성원이 추가됨 |
    | Team Member Removed | 팀에서 구성원이 제거됨 |
    | Org Member Invited | 구성원이 조직에 초대됨 |
    | Organization Member Added | 조직에 구성원이 추가됨 |
    | Organization Member Removed | 조직에서 구성원이 제거됨 |
    | Member Role Changed | 조직 내 구성원의 역할이 변경됨 |
    | Organization Created | 조직이 생성됨 |
    | Organization Settings Updated | 조직 설정이 업데이트됨 |
    | Registry Access Management enabled | Registry Access Management가 활성화됨 |
    | Registry Access Management disabled | Registry Access Management가 비활성화됨 |
    | Registry Access Management registry added | 레지스트리가 추가됨 |
    | Registry Access Management registry removed | 레지스트리가 제거됨 |
    | Registry Access Management registry updated | 레지스트리가 업데이트됨 |
    | Single Sign-On domain added | SSO 도메인이 추가됨 |
    | Single Sign-On domain deleted | SSO 도메인이 제거됨 |
    | Single Sign-On domain verified | SSO 도메인이 확인됨 |
    | Organization Auto-Provisioning Toggled | 도메인의 자동 프로비저닝이 켜지거나 꺼짐 |
    | Access token created | 액세스 토큰이 생성됨 |
    | Access token updated | 액세스 토큰이 업데이트됨 |
    | Access token revoked | 액세스 토큰이 취소됨 |
    | Access token deleted | 액세스 토큰이 삭제됨 |
    | Custom role created | 사용자 지정 역할이 생성됨 |
    | Custom role updated | 사용자 지정 역할이 업데이트됨 |
    | Custom role deleted | 사용자 지정 역할이 삭제됨 |

??? note "Enterprise"

    다음 표는 설정 정책과 회사 수준의 SSO 및 SCIM 연결에 관한 엔터프라이즈 이벤트를 정리한 것입니다.

    | 이벤트 | 설명 |
    |:------|:------------|
    | Policy created | 설정 정책이 추가됨 |
    | Policy updated | 설정 정책이 업데이트됨 |
    | Policy deleted | 설정 정책이 삭제됨 |
    | Policy transferred | 설정 정책이 다른 소유자에게 이전됨 |
    | Create SSO Connection | 조직 또는 회사 SSO 연결이 생성됨 |
    | Update SSO Connection | 조직 또는 회사 SSO 연결이 업데이트됨 |
    | Delete SSO Connection | 조직 또는 회사 SSO 연결이 삭제됨 |
    | Enforce SSO | 연결의 SSO 강제 설정이 전환됨 |
    | Enforce SCIM | 연결의 SCIM 설정이 전환됨 |
    | Refresh SCIM Token | SCIM 토큰이 갱신됨 |
    | Change SSO Connection Type | 연결 유형이 변경됨 |
    | Toggle JIT provisioning | 연결의 JIT 프로비저닝 설정이 전환됨 |

??? note "Repository"

    다음 표는 생성, 삭제, 공개 범위, 태그와 그 밖의 관련 저장소 변경에 관한 저장소 이벤트를 정리한 것입니다.

    !!! note "Note"

        사용자 동작이 포함된 이벤트 설명에는 Docker 사용자 이름, 개인 액세스 토큰(PAT) 또는 조직 액세스 토큰(OAT)이 표시될 수 있습니다. 예를 들어 사용자가 태그를 푸시하면 설명에 다음과 같이 표시될 수 있습니다. `<user-access-token>` pushed the tag to the repository.

    | 이벤트 | 설명 |
    |:------|:------------|
    | Repository Created | 저장소가 생성됨 |
    | Repository Deleted | 저장소가 삭제됨 |
    | Repository Updated | 저장소의 설명, 전체 설명 또는 상태가 업데이트됨 |
    | Privacy Changed | 저장소의 공개 범위 설정이 업데이트됨 |
    | Tag Pushed | 태그가 푸시됨 |
    | Tag Deleted | 태그가 삭제됨 |
    | Categories updated | 저장소 범주가 설정되거나 업데이트됨 |
    | Tag immutability updated | 태그 불변성이 업데이트됨 |

??? note "Billing"

    다음 표는 요금제 변경, 시트, 라이선스 할당에 관한 결제 이벤트를 정리한 것입니다.

    | 이벤트 | 설명 |
    |:------|:------------|
    | Plan Upgraded | 결제 요금제가 업그레이드됨 |
    | Plan Downgraded | 결제 요금제가 다운그레이드됨 |
    | Seat Added | 결제 요금제에 시트가 추가됨 |
    | Seat Removed | 결제 요금제에서 시트가 제거됨 |
    | Billing Cycle Changed | 결제 주기가 변경됨 |
    | Plan Downgrade Canceled | 예약된 요금제 다운그레이드가 취소됨 |
    | Seat Removal Canceled | 예약된 시트 제거가 취소됨 |
    | Plan Upgrade Requested | 사용자가 요금제 업그레이드를 요청함 |
    | Plan Downgrade Requested | 사용자가 요금제 다운그레이드를 요청함 |
    | Seat Addition Requested | 사용자가 시트 추가를 요청함 |
    | Seat Removal Requested | 사용자가 시트 축소를 요청함 |
    | Billing Cycle Change Requested | 사용자가 결제 주기 변경을 요청함 |
    | Plan Downgrade Cancellation Requested | 사용자가 예약된 요금제 다운그레이드의 취소를 요청함 |
    | Seat Removal Cancellation Requested | 사용자가 예약된 시트 제거의 취소를 요청함 |
    | Billing Product Changed | 구독 중인 제품이 변경됨 |
    | License Assigned | 사용자에게 제품 라이선스가 할당됨 |
    | License Removed | 사용자에게서 제품 라이선스가 제거됨 |
    | Auto-assign rule created | 라이선스 자동 할당 규칙이 생성됨 |
    | Auto-assign rule removed | 라이선스 자동 할당 규칙이 제거됨 |
    | Automatic License Assignment Enabled | 제품의 라이선스 자동 할당이 켜짐 |
    | Automatic License Assignment Disabled | 제품의 라이선스 자동 할당이 꺼짐 |
    | Licenses Expired | 라이선스가 만료됨 |

??? note "OIDC"

    다음 표는 OIDC 연결의 생성, 업데이트, 삭제에 관한 OIDC 이벤트를 정리한 것입니다.

    | 이벤트 | 설명 |
    |:------|:------------|
    | OIDC connection created | OIDC 연결이 생성됨 |
    | OIDC connection updated | OIDC 연결이 업데이트됨 |
    | OIDC connection deleted | OIDC 연결이 삭제됨 |

??? note "Offload"

    다음 표는 임대(lease) 시작과 종료에 관한 Offload 이벤트를 정리한 것입니다.

    !!! note "Note"

        이벤트 설명에는 동작을 수행한 사람의 Docker 사용자 이름과 임대에 관한 세부 정보가 표시됩니다.

    | 이벤트 | 설명 |
    |:------|:------------|
    | Offload lease start | Offload 임대가 시작됨 |
    | Offload lease end | Offload 임대가 종료됨 |

??? note "Governance"

    다음 표는 정책과 설정 변경 등 AI Governance 관리자 감사 추적에 관한 거버넌스 이벤트를 정리한 것입니다. 정책 결정이나 샌드박스 세션 같은 강제 적용 이벤트는 [AI Governance 감사 로그](../../ai-governance/organization/audit/index.md)를 참고하세요.

    | 이벤트 | 설명 |
    |:------|:------------|
    | AI Governance Policy created | AI 거버넌스 정책이 생성됨 |
    | AI Governance Policy updated | AI 거버넌스 정책이 업데이트됨 |
    | AI Governance Policy deleted | AI 거버넌스 정책이 삭제됨 |
    | AI Governance Settings updated | AI 거버넌스 설정이 업데이트됨 |

## 다음 단계

- [역할과 권한](../../security/roles-and-permissions/index.md): **View activity logs** 권한과 사용자 지정 역할
- [AI Governance 감사 로그](../../ai-governance/organization/audit/index.md): 정책 결정과 샌드박스 세션 같은 강제 적용 이벤트
- [감사 로그 API](https://docs.docker.com/reference/api/hub/latest/#tag-audit-logs): 프로그래밍 방식의 이벤트 조회
