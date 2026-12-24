<!-- 원문: https://docs.docker.com/ai/gordon/how-to/docker-desktop/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop에서 Gordon 사용하기

**요구 사항:** Docker Desktop [4.74.0](https://docs.docker.com/desktop/release-notes/#4740) 이상

Gordon은 Docker Desktop에 통합되어 있습니다. 사이드바에서 Gordon 보기를 열 수 있습니다.

## 기본 사용법

Gordon을 사용하려면 다음을 수행하세요.

1. Docker Desktop을 열고 Docker 계정에 로그인합니다.
2. 사이드바에서 **Gordon**을 선택합니다.
3. 입력 필드에 질문이나 요청을 입력합니다.
4. <kbd>Enter</kbd>를 누르거나 보내기 버튼을 선택합니다.

Gordon은 채팅 보기에서 응답하며 세션 내내 컨텍스트를 유지합니다.

## 작업 디렉터리

작업 디렉터리는 Gordon 파일 작업의 기본 컨텍스트를 설정합니다. Gordon을 시작할 때 작업 디렉터리를 선택하거나, 대화 중에 디렉터리 아이콘을 사용하여 변경하세요.

1. Gordon 입력 영역에서 디렉터리 아이콘을 선택합니다.
2. 다른 디렉터리를 찾아 선택합니다.

## 상황별 도움말

Gordon 아이콘은 Docker Desktop 곳곳에 표시됩니다. 이 아이콘을 선택하면 컨테이너 로그나 빌드 출력처럼 작업 중인 항목에 대한 컨텍스트가 미리 로드된 상태로 Gordon이 열립니다.

## 사용량 표시기

Docker Desktop에는 사용량 한도에 얼마나 가까운지 확인할 수 있는 사용량 표시기가 있습니다. 자세한 내용은 [사용량 한도](../usage-limits.md)를 참고하세요.

## Gordon 비활성화하기

Gordon을 비활성화하려면 다음을 수행하세요.

1. Docker Desktop의 Settings를 엽니다.
2. **AI** 섹션으로 이동합니다.
3. **Enable Gordon** 옵션을 선택 해제합니다.
4. **Apply**를 선택합니다.

## 도구 구성하기

Gordon이 접근할 수 있는 도구를 제어할 수 있습니다. 도구 권한을 활성화, 비활성화, 세밀하게 조정하는 방법은 [도구 구성](configure-tools.md)을 참고하세요.
