<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/hub-images/tags/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hub의 태그

태그를 사용하면 단일 Docker Hub 저장소 안에서 이미지의 여러 버전을 관리할 수 있습니다. `docs/base:testing`처럼 각 이미지에 특정 `:<tag>`를 추가해 다양한 사용 사례에 맞게 이미지 버전을 구성하고 구분할 수 있습니다. 태그를 지정하지 않으면 이미지는 기본적으로 `latest` 태그를 사용합니다.

## 로컬 이미지에 태그 지정하기

로컬 이미지에 태그를 지정하려면 다음 방법 가운데 하나를 사용합니다.

- 이미지를 빌드할 때 `docker build -t <org-or-user-namespace>/<repo-name>[:<tag>`를 사용합니다.
- `docker tag <existing-image> <org-or-user-namespace>/<repo-name>[:<tag>]`로 기존 로컬 이미지에 태그를 다시 지정합니다.
- 변경 사항을 커밋할 때 `docker commit <existing-container> <org-or-user-namespace>/<repo-name>[:<tag>]`를 사용합니다.

그런 다음 이름이나 태그로 지정된 저장소에 이 이미지를 푸시할 수 있습니다.

```console
$ docker push <org-or-user-namespace>/<repo-name>:<tag>
```

그러면 이미지가 업로드되어 Docker Hub에서 사용할 수 있게 됩니다.

## 저장소 태그 보기

사용할 수 있는 태그와 연결된 이미지의 크기를 볼 수 있습니다.

1. [Docker Hub](https://hub.docker.com)에 로그인합니다.
2. **My Hub** > **Repositories**를 선택합니다.

    저장소 목록이 나타납니다.

3. 저장소를 선택합니다.

    저장소의 **General** 페이지가 나타납니다.

4. **Tags** 탭을 선택합니다.

태그의 다이제스트를 선택하면 자세한 내용을 볼 수 있습니다.

## 저장소 태그 삭제하기

저장소 소유자나 권한을 부여받은 다른 팀 구성원만 태그를 삭제할 수 있습니다.

!!! note "Note"

    저장소에 [변경할 수 없는 태그](immutable-tags.md)가 활성화되어 있으면 그 태그는 삭제할 수 없습니다. 변경할 수 있는 태그만 삭제할 수 있습니다.

1. [Docker Hub](https://hub.docker.com)에 로그인합니다.
2. **My Hub** > **Repositories**를 선택합니다.

    저장소 목록이 나타납니다.

3. 저장소를 선택합니다.

    저장소의 **General** 페이지가 나타납니다.

4. **Tags** 탭을 선택합니다.

5. 삭제할 태그 옆의 해당 체크박스를 선택합니다.

6. **Delete**를 선택합니다.

    확인 대화 상자가 나타납니다.

7. **Delete**를 선택합니다.
