<!-- 원문: https://docs.docker.com/ai/gordon/how-to/configure-tools/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Gordon의 도구 구성하기

**요구 사항:** Docker Desktop [4.74.0](https://docs.docker.com/desktop/release-notes/#4740) 이상

Gordon에는 기능을 확장하는 내장 도구가 포함되어 있습니다. 보안 요구 사항과 워크플로의 필요에 따라 Gordon이 접근할 수 있는 도구를 구성할 수 있습니다.

도구 구성은 추가적인 제어 계층을 제공합니다.

- 활성화된 도구: Gordon이 이 도구를 사용하는 작업을 제안할 수 있습니다(사용자의 승인 필요).
- 비활성화된 도구: Gordon이 이 도구를 사용할 수 없으며 사용 권한도 요청하지 않습니다.

## 도구 설정에 접근하기

Gordon의 도구를 구성하려면 다음을 수행하세요.

1. Docker Desktop을 엽니다.
2. 사이드바에서 **Gordon**을 선택합니다.
3. 텍스트 입력 영역 아래쪽의 설정 아이콘을 선택합니다.

    ![세션 설정 아이콘](../../../../../docker/ai/gordon/images/gordon_permission_settings.avif)

도구 설정 대화 상자가 **Basic**과 **Advanced** 두 개의 탭으로 열립니다.

## 기본 도구 설정

**Basic** 탭에서는 개별 도구를 전역으로 활성화하거나 비활성화할 수 있습니다.

도구를 비활성화하려면 다음을 수행하세요.

1. 목록에서 비활성화할 도구를 찾습니다.
2. 토글을 끕니다.
3. **Save**를 선택합니다.

비활성화된 도구는 승인하더라도 Gordon이 사용할 수 없습니다.

## 고급 도구 설정

**Advanced** 탭에서는 특정 명령이나 패턴에 대한 세분화된 허용 목록과 거부 목록을 만들 수 있습니다.

허용 목록:
주 도구가 비활성화되어 있어도 Gordon은 허용 목록에 있는 명령을 사용할 수 있습니다. 예를 들어 셸 도구는 비활성화하고 `cat`, `grep`, `ls`는 허용할 수 있습니다.

거부 목록:
도구를 활성화한 상태로 특정 명령을 차단합니다. 예를 들어 셸 도구는 허용하고 `chown`과 `chmod`는 거부할 수 있습니다.

구성하려면 다음을 수행하세요.

1. **Advanced** 탭으로 전환합니다.
2. **Allow rules** 또는 **Deny rules**에 명령을 추가합니다.
3. **Save**를 선택합니다.

![고급 도구 구성](../../../../../docker/ai/gordon/images/gordon_advanced_tool_config.avif)

YOLO 모드(권한 확인을 우회하는 자동 승인 모드)가 활성화되어 있지 않은 한, Gordon은 허용 목록에 있는 도구를 실행하기 전에도 승인을 요청합니다.

## 조직 제어

Business 구독의 경우 관리자가 Settings Management를 사용하여 조직 전체의 도구 접근을 제어할 수 있습니다.

관리자는 다음을 할 수 있습니다.

- 모든 사용자에 대해 특정 도구 비활성화
- 사용자가 변경하지 못하도록 도구 구성 잠금
- 조직 전체 도구 정책 설정

자세한 내용은 [Settings Management](../../../desktop/enterprise/hardened-desktop/settings-management/index.md)를 참고하세요.
