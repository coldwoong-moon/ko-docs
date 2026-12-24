<!-- 원문: https://docs.docker.com/sandboxes-web/faq/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Sandboxes 웹 콘솔 FAQ

요금제, 계정 접근, 팀 사용은 [Docker Sandboxes FAQ](../sandboxes/faq.md)를 참고하세요.

## 비공개 키트를 사용할 수 있나요?

Docker Sandboxes CLI를 사용하면 비공개 Docker Hub 키트를 실행할 수 있습니다. 콘솔에서 키트를 시작하려면 키트와 그 기본 이미지가 모두 공개되어 있어야 합니다. **Kits** 페이지에서 복사할 CLI 명령을 제공합니다.

샌드박스 안에서 비공개 GitHub 저장소에 접근하려면 [GitHub 자격 증명](secrets.md#github-credential)을 사용하세요.

## 시작 화면에서 이 네트워크 정책이 선택되어 있는 이유는 무엇인가요?

시작 화면은 이 브라우저에서 마지막으로 시작할 때 선택한 정책을 기억합니다. 저장된 선택이 없으면 계정의 **Always applied** 정책을 선택합니다. 선택 사항인 항목은 시작하기 전에 변경할 수 있습니다. 필수 항목을 변경하려면 [Policies 페이지](policies.md)에서 정책을 업데이트하세요.

키트도 네트워크 접근을 허용할 수 있습니다. 규칙이 함께 작동하는 방식은 [아웃바운드 네트워크 접근](../sandboxes/network-access.md)을 참고하세요. 서비스에 자격 증명이 필요하면 시작할 때 [해당 시크릿을 선택](secrets.md)하세요.

## 클라우드 서비스는 로그와 원격 측정 데이터를 얼마나 오래 보관하나요?

서비스 로그는 31일, 원시 원격 측정 데이터는 12개월 동안 보관됩니다.

## 일시 중지된 샌드박스 스냅샷은 얼마나 오래 보관되나요?

클라우드 샌드박스를 일시 중지할 때 저장된 스냅샷은 7일 동안 사용하지 않으면 삭제됩니다. 보관해야 할 작업이 있다면 자리를 비우기 전에 [샌드박스에서 파일을 복사](sandboxes.md#source-code-and-files)하세요.
