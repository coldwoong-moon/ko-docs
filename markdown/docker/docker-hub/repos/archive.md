<!-- 원문: https://docs.docker.com/docker-hub/repos/archive/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 저장소 보관하기와 보관 해제하기

Docker Hub에서 저장소를 보관해 읽기 전용으로 표시하고 더 이상 활발하게 유지 관리되지 않음을 나타낼 수 있습니다. 이렇게 하면 워크플로에서 오래되었거나 지원되지 않는 이미지를 사용하는 것을 막는 데 도움이 됩니다. 필요하면 보관된 저장소를 보관 해제할 수도 있습니다.

Docker Hub는 [**Repositories** 페이지](https://hub.docker.com/repositories/)에서 1년 넘게 업데이트되지 않은 저장소 옆에 아이콘(![오래됨 아이콘](../../../../docker/docker-hub/repos/images/outdated-icon.webp))을 표시해 강조합니다. 강조된 저장소를 검토하고 필요하면 보관하는 것을 고려하세요.

저장소를 보관하면 다음과 같은 일이 일어납니다.

- 저장소 정보를 수정할 수 없습니다.
- 저장소에 새 이미지를 푸시할 수 없습니다.
- 공개 저장소 페이지에 **Archived** 레이블이 표시됩니다.
- 사용자는 여전히 이미지를 가져올 수 있습니다.

보관된 저장소를 보관 해제해 보관 상태를 제거할 수 있습니다. 보관 해제하면 다음과 같은 일이 일어납니다.

- 저장소 정보를 수정할 수 있습니다.
- 저장소에 새 이미지를 푸시할 수 있습니다.
- 공개 저장소 페이지에서 **Archived** 레이블이 제거됩니다.

## 저장소 보관하기

1. [Docker Hub](https://hub.docker.com)에 로그인합니다.
2. **My Hub** > **Repositories**를 선택합니다.

    저장소 목록이 나타납니다.

3. 저장소를 선택합니다.

    저장소의 **General** 페이지가 나타납니다.

4. **Settings** 탭을 선택합니다.
5. **Archive repository**를 선택합니다.
6. 확인을 위해 저장소 이름을 입력합니다.
7. **Archive**를 선택합니다.

## 저장소 보관 해제하기

1. [Docker Hub](https://hub.docker.com)에 로그인합니다.
2. **My Hub** > **Repositories**를 선택합니다.

    저장소 목록이 나타납니다.

3. 저장소를 선택합니다.

    저장소의 **General** 페이지가 나타납니다.

4. **Settings** 탭을 선택합니다.
5. **Unarchive repository**를 선택합니다.
