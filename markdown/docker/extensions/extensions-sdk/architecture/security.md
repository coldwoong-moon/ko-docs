<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/architecture/security/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 확장 보안

## 확장 기능

확장에는 다음과 같은 선택적 부분이 있을 수 있습니다.

* Docker Desktop Dashboard에 표시되는 HTML 또는 JavaScript 사용자 인터페이스
* 컨테이너로 실행되는 백엔드 부분
* 호스트 머신에 배포되는 실행 파일

확장은 Docker Desktop 사용자와 같은 권한으로 실행됩니다. 확장은 모든 Docker 명령 실행(컨테이너 실행과 폴더 마운트 포함), 확장 바이너리 실행, Docker Desktop을 실행하는 사용자가 접근할 수 있는 머신의 파일에 대한 접근 등을 할 수 있습니다.
확장이 확장 메타데이터의 [host 섹션](metadata.md#host-section)에 나열한 바이너리만 실행하도록 제한되지는 않는다는 점에 유의하세요. 이러한 바이너리는 사용자로 실행되는 모든 코드를 포함할 수 있으므로, 사용자에게 실행 권한이 있는 한 다른 모든 명령을 실행할 수 있습니다.

Extensions SDK는 확장 UI 코드에서 명령을 호출하거나 이러한 바이너리를 호출할 수 있는 JavaScript API 모음을 제공합니다. 확장은 백그라운드에서 오래 실행되는 컨테이너를 시작하는 백엔드 부분도 제공할 수 있습니다.

!!! important "Important"

    확장은 Docker Desktop을 실행하는 사용자와 같은 접근 권한을 가지므로, 확장을 설치할 때는 게시자나 작성자를 신뢰할 수 있는지 확인하세요.
