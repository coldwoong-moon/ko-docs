<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/architecture/metadata/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 확장 메타데이터

## metadata.json 파일

`metadata.json` 파일은 확장의 진입점입니다. 이름, 버전, 설명 등 확장의 메타데이터가 들어 있습니다. 확장을 빌드하고 실행하는 데 필요한 정보도 들어 있습니다. Docker 확장의 이미지는 파일 시스템 루트에 `metadata.json` 파일을 포함해야 합니다.

`metadata.json` 파일의 형식은 다음과 같아야 합니다.

```json
{
    "icon": "extension-icon.svg",
    "ui": ...
    "vm": ...
    "host": ...
}
```

`ui`, `vm`, `host` 섹션은 선택 사항이며 해당 확장이 제공하는 내용에 따라 달라집니다. 이 섹션들은 설치할 확장 콘텐츠를 설명합니다.

### UI 섹션

`ui` 섹션은 Docker Desktop의 대시보드에 추가되는 새 탭을 정의합니다. 다음 형식을 따릅니다.

```json
"ui":{
    "dashboard-tab":
    {
        "title":"MyTitle",
        "root":"/ui",
        "src":"index.html"
    }
}
```

`root`는 확장 이미지 파일 시스템에서 UI 코드가 있는 폴더를 지정합니다.
`src`는 확장 탭에 로드할 진입점을 지정합니다.

다른 UI 확장 지점은 향후 제공될 예정입니다.

### VM 섹션

`vm` 섹션은 Desktop VM 안에서 실행되는 백엔드 서비스를 정의합니다. Desktop VM에서 실행할 서비스를 지정하는 `image` 또는 `compose.yaml` 파일을 정의해야 합니다.

```json
"vm": {
    "image":"${DESKTOP_PLUGIN_IMAGE}"
},
```

`image`를 사용하면 확장용 기본 compose 파일이 생성됩니다.

> `${DESKTOP_PLUGIN_IMAGE}`는 확장을 패키징하는 이미지를 쉽게 참조할 수 있게 해 주는 특정 키워드입니다.
> 여기에 다른 전체 이미지 이름을 지정할 수도 있습니다. 하지만 많은 경우 같은 이미지를 사용하면 확장 개발이 더 쉬워집니다.

```json
"vm": {
    "composefile": "compose.yaml"
},
```

예를 들어 볼륨 정의가 있는 Compose 파일은 다음과 같습니다.

```yaml
services:
  myExtension:
    image: ${DESKTOP_PLUGIN_IMAGE}
    volumes:
      - /host/path:/container/path
```

### Host 섹션

`host` 섹션은 Docker Desktop이 호스트에 복사하는 실행 파일을 정의합니다.

```json
  "host": {
    "binaries": [
      {
        "darwin": [
          {
            "path": "/darwin/myBinary"
          },
        ],
        "windows": [
          {
            "path": "/windows/myBinary.exe"
          },
        ],
        "linux": [
          {
            "path": "/linux/myBinary"
          },
        ]
      }
    ]
  }
```

`binaries`는 Docker Desktop이 확장 이미지에서 호스트로 복사하는 바이너리 목록을 정의합니다.

`path`는 이미지 파일 시스템의 바이너리 경로를 지정합니다. Docker Desktop은 이 파일들을 자체 위치에 복사하는 역할을 하며, JavaScript API로 이 바이너리를 호출할 수 있습니다.

[실행 파일을 호출](../guides/invoke-host-binaries.md)하는 방법을 알아보세요.
