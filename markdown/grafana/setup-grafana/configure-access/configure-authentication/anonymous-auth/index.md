<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/anonymous-auth/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 익명 인증

설정 파일에서 익명 접근을 활성화하면 로그인하지 않고도 Grafana에 접근하게 할 수 있습니다.

!!! note

    익명 사용자는 Grafana Enterprise에서 활성 사용자로 요금이 부과됩니다.

## 시작하기 전에

장치를 보려면 다음이 필요합니다.

- 일반적으로 서버 관리자에게만 부여되며 사용자와 장치 탭을 읽을 수 있게 해 주는 `users:read` 권한.

## 익명 장치

익명 장치 기능은 Grafana 인스턴스 안의 익명 접근에 대한 관리와 모니터링을 강화합니다. 이 기능은 익명 사용에 대한 제어와 투명성을 높이기 위한 지속적인 노력의 일부입니다.

이제 사용자는 지난 30일간의 장치 및 사용자 수를 포함한 익명 사용 통계를 볼 수 있습니다.

- **Administration -> Users**로 이동하여 익명 장치 탭에 접근합니다.
- 사용 통계 페이지 -> Usage & Stats 페이지의 새 통계는 지난 30일간의 활성 익명 장치를 보여 줍니다.

익명 장치의 수는 기본적으로 제한되지 않습니다. `device_limit` 설정 옵션을 사용하면 익명 장치의 수에 제한을 적용할 수 있습니다. 이를 통해 Grafana 인스턴스의 사용을 더 잘 제어하고 환경의 한도 안에서 사용량을 유지할 수 있습니다. 제한에 도달하면 Grafana에 접근하려는 새 장치는 접근이 거부됩니다.

## 설정

예:

```bash
[auth.anonymous]
enabled = true

# Organization name that should be used for unauthenticated users
org_name = Main Org.

# Role for unauthenticated users, other valid values are `Editor` and `Admin`
org_role = Viewer

# Hide the Grafana version text from the footer and help tooltip for unauthenticated users (default: false)
hide_version = true

# Setting this limits the number of anonymous devices in your instance. Any new anonymous devices added after the limit has been reached will be denied access.
device_limit =
```

Grafana UI에서 조직 이름을 변경하면 이 설정도 새 이름과 일치하도록 업데이트해야 합니다.

## 익명 접근 라이선스

Grafana Enterprise(자체 관리형)는 익명 접근을 활성 사용자로 라이선스합니다.

익명 접근을 사용하면 로그인 자격 증명 없이 Grafana를 사용할 수 있습니다. 이것은 대시보드를 공유하는 초기 방법이었지만, 공개 대시보드가 대시보드를 공유하는 더 안전한 방법을 제공합니다.

### 익명 사용을 계산하는 방식

Grafana는 익명 장치에서 익명 활성 사용자를 추정합니다.

- **계산 규칙**: Grafana는 감지된 익명 장치 3대마다 익명 사용자 1명으로 계산합니다.
