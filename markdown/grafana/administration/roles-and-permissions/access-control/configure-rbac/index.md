<!-- 원문: https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/configure-rbac/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana에서 RBAC 옵션 설정하기

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud)에서 사용할 수 있습니다.

아래 표는 Grafana 스택에서 사용할 수 있는 RBAC 설정 옵션을 설명합니다. 다른 Grafana 설정과 마찬가지로 이러한 옵션을 [환경 변수](../../../../setup-grafana/configure-grafana/index.md#override-configuration-with-environment-variables)로 적용할 수 있습니다.

| 설정 | 필수 | 설명 | 기본값 |
| ------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `permission_cache` | 아니요 | 사용자의 권한을 불러오고 평가할 때 인메모리 캐시를 사용하려면 활성화합니다. | `true` |
| `permission_validation_enabled` | 아니요 | 사용자가 역할을 만들거나 업데이트할 때 Grafana가 권한의 유효성 검사를 적용합니다. 시스템은 각 권한의 범위와 작업을 내부 목록과 대조하여 유효한지 확인합니다. 기본적으로 범위나 작업이 인식되지 않으면 Grafana는 경고 메시지를 로그에 기록합니다. `true`로 설정하면 Grafana가 오류를 반환합니다. | `true` |
| `reset_basic_roles` | 아니요 | Grafana 기본 역할(Viewer, Editor, Admin, Grafana Admin)의 권한을 기본값으로 재설정합니다. 경고: 이 설정 옵션을 `true`로 두면 재부팅할 때마다 재설정됩니다. | `true` |

## RBAC 설정 예제

```bash
[rbac]

permission_cache = true
```
