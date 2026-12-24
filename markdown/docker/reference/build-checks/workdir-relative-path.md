<!-- 원문: https://docs.docker.com/reference/build-checks/workdir-relative-path/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# WorkdirRelativePath

## 출력

```text
Relative workdir 'app/src' can have unexpected results if the base image changes
```

## 설명

빌드 단계에서 `WORKDIR`을 지정할 때 `/build` 같은 절대 경로나 `./build` 같은 상대 경로를 사용할 수 있습니다. 상대 경로를 사용하면 작업 디렉터리는 이전 작업 디렉터리를 기준으로 합니다. 따라서 베이스 이미지가 `/usr/local/foo`를 작업 디렉터리로 사용하고 `WORKDIR build`처럼 상대 디렉터리를 지정하면 실제 작업 디렉터리는 `/usr/local/foo/build`가 됩니다.

`WorkdirRelativePath` 빌드 규칙은 같은 Dockerfile에서 먼저 절대 경로를 지정하지 않고 상대 경로로 `WORKDIR`을 사용하면 경고합니다. 이 규칙의 근거는 외부에서 빌드된 베이스 이미지에 상대 작업 디렉터리를 사용하면 망가지기 쉽다는 것입니다. 업스트림에서 예고 없이 작업 디렉터리가 변경되어 빌드의 디렉터리 계층이 완전히 달라질 수 있기 때문입니다.

!!! note "Note"

    `WORKDIR`은 셸 확장을 수행하지 않습니다. `~`나 `~username`으로 시작하는 경로는 리터럴 디렉터리 이름으로 취급되며 사용자의 홈 디렉터리로 해석되지 않습니다.

## 예제

❌ 나쁨: 베이스 이미지의 `WORKDIR`이 `/`라고 가정합니다(업스트림에서 이것이 변경되면 `web` 단계가 망가집니다).

```dockerfile
FROM nginx AS web
WORKDIR usr/share/nginx/html
COPY public .
```

✅ 좋음: 앞에 슬래시를 붙이면 `WORKDIR`이 항상 원하는 경로가 됩니다.

```dockerfile
FROM nginx AS web
WORKDIR /usr/share/nginx/html
COPY public .
```
