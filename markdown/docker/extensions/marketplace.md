<!-- 원문: https://docs.docker.com/extensions/marketplace/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Marketplace 확장

!!! important "Important"

    Docker Extensions는 클래식 UI에서만 사용할 수 있습니다.

Extensions Marketplace에는 두 가지 유형의 확장이 있습니다.

- Docker가 검토한 확장
- 자체 게시된 확장

Docker가 검토한 확장은 한층 높은 신뢰와 품질을 보장하기 위해 Docker Extensions 팀이 수동으로 검토합니다. Marketplace에 **Reviewed**로 표시됩니다.

자체 게시된 확장은 확장 개발자가 자율적으로 게시하며 자동화된 유효성 검사 과정을 거칩니다. Marketplace에 **Not reviewed**로 표시됩니다.

!!! important "Important"

    Marketplace 확장은 Docker가 검토하지만 전체 보안 감사를 받는 것은 아닙니다. 확장은 호스트 수준 권한으로 실행됩니다. 바이너리를 설치하고, Docker Engine에 접근하고, 명령을 호출하고, 머신의 파일에 접근할 수 있습니다. 신뢰하는 게시자의 확장만 설치하세요.

## 확장 설치하기

!!! note "Note"

    일부 확장은 사용하기 전에 별도의 계정을 만들어야 합니다.

확장을 설치하려면 다음과 같이 하세요.

1. Docker Desktop을 엽니다.
2. Docker Desktop Dashboard에서 **Extensions** 탭을 선택합니다.
    Extensions Marketplace가 **Browse** 탭으로 열립니다.
3. 사용할 수 있는 확장을 둘러봅니다.
    확장 목록은 **Recently added**, **Most installed** 또는 알파벳순으로 정렬할 수 있습니다. 또는 **Content**나 **Categories** 드롭다운 메뉴를 사용해 검토 여부나 카테고리별로 확장을 검색할 수 있습니다.
4. 확장을 고르고 **Install**을 선택합니다.

여기에서 **Open**을 선택해 확장에 접근하거나 다른 확장을 추가로 설치할 수 있습니다. 확장은 왼쪽 메뉴와 **Manage** 탭에도 나타납니다.

## 확장 업데이트하기

Docker Desktop 릴리스와 별개로 모든 확장을 업데이트할 수 있습니다. 확장을 최신 버전으로 업데이트하려면 Docker Desktop Dashboard로 이동해 **Manage** 탭을 선택하세요.

**Manage** 탭에는 설치된 모든 확장이 표시됩니다. 확장에 새 버전이 있으면 **Update** 버튼이 표시됩니다.

## 확장 제거하기

확장은 언제든지 제거할 수 있습니다.

!!! note "Note"

    확장이 사용한 데이터 중 볼륨에 저장된 데이터는 직접 삭제해야 합니다.

1. Docker Desktop Dashboard로 이동해 **Manage** 탭을 선택합니다.
    설치한 확장 목록이 표시됩니다.
2. 제거하려는 확장 오른쪽의 줄임표를 선택합니다.
3. **Uninstall**을 선택합니다.
