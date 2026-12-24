<!-- 원문: https://docs.docker.com/docker-hub/repos/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 저장소 만들기

1. [Docker Hub](https://hub.docker.com)에 로그인합니다.
2. **My Hub** > **Repositories**를 선택합니다.
3. 오른쪽 상단 모서리 근처에서 **Create repository**를 선택합니다.
4. **Namespace**를 선택합니다.

    자신의 사용자 계정 아래나, 소유자 또는 편집자로 속한 조직 아래에 둘 수 있습니다.

5. **Repository Name**을 지정합니다.

    저장소 이름은 다음 조건을 충족해야 합니다.

    - 고유해야 합니다.
    - 2자에서 255자 사이여야 합니다.
    - 소문자, 숫자, 하이픈(`-`), 밑줄(`_`)만 포함해야 합니다.

    !!! note "Note"

        Docker Hub 저장소를 만든 뒤에는 이름을 바꿀 수 없습니다.

6. **Short description**을 지정합니다.

    설명은 최대 100자까지 가능합니다. 검색 결과에 표시됩니다.

7. 기본 공개 여부를 선택합니다.

    - **Public**: 저장소가 Docker Hub 검색 결과에 나타나며 누구나 가져올 수 있습니다.
    - **Private**: 저장소가 Docker Hub 검색 결과에 나타나지 않으며 본인과 협력자만 접근할 수 있습니다. 또한 조직의 네임스페이스를 선택했다면 해당하는 역할이나 권한이 있는 사람도 저장소에 접근할 수 있습니다. 자세한 내용은 [역할과 권한](https://docs.docker.com/security/roles-and-permissions/)을 참고하세요.

    !!! note "Note"

        새 저장소를 만드는 조직에서 어떤 공개 여부를 선택할지 확실하지 않다면 Docker는 **Private**을 선택하도록 권장합니다.

8. **Create**를 선택합니다.

저장소가 만들어지면 **General** 페이지가 나타납니다. 이제 다음을 관리할 수 있습니다.

- [저장소 정보](manage/information.md)
- [접근](manage/access.md)
- [이미지](manage/hub-images/index.md)
- [자동 빌드](manage/builds/index.md)
- [웹훅](manage/webhooks.md)
- [이미지 보안 인사이트](manage/vulnerability-scanning.md)
