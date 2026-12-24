<!-- 원문: https://docs.docker.com/compose/how-tos/file-watch/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose Watch 사용하기

`watch` 속성은 코드를 편집하고 저장할 때 실행 중인 Compose 서비스를 자동으로 업데이트하고 미리 보여 줍니다. 많은 프로젝트에서 작업을 저장하면 서비스가 자동으로 업데이트되므로, Compose가 실행된 뒤에는 손대지 않아도 되는 개발 워크플로를 사용할 수 있습니다.

`watch`는 다음 파일 경로 규칙을 따릅니다.

* 무시 파일 패턴을 제외한 모든 경로는 프로젝트 디렉터리를 기준으로 합니다.
* 디렉터리는 재귀적으로 감시합니다.
* glob 패턴은 지원하지 않습니다.
* `.dockerignore`의 규칙이 적용됩니다.

    * `ignore` 옵션을 사용해 무시할 추가 경로를 정의합니다(같은 문법).
    * 일반적인 IDE(Vim, Emacs, JetBrains 등)의 임시/백업 파일은 자동으로 무시됩니다.
    * `.git` 디렉터리는 자동으로 무시됩니다.

Compose 프로젝트의 모든 서비스에 `watch`를 켤 필요는 없습니다. 어떤 경우에는 Javascript 프런트엔드처럼 프로젝트의 일부만 자동 업데이트에 적합할 수 있습니다.

Compose Watch는 `build` 속성을 사용해 로컬 소스 코드로 빌드한 서비스와 함께 동작하도록 설계되었습니다. `image` 속성으로 지정한 미리 빌드된 이미지에 의존하는 서비스의 변경 사항은 추적하지 않습니다.

## Compose Watch와 바인드 마운트 비교

Compose는 서비스 컨테이너 안에서 호스트 디렉터리를 공유하는 기능을 지원합니다. Watch 모드는 이 기능을 대체하는 것이 아니라, 컨테이너에서 개발하는 데 특히 적합한 동반 기능입니다.

더 중요한 점은 `watch`가 바인드 마운트로는 실용적이지 않은 더 세밀한 제어를 가능하게 한다는 것입니다. Watch 규칙을 사용하면 감시하는 트리 안에서 특정 파일이나 디렉터리 전체를 무시할 수 있습니다.

예를 들어 JavaScript 프로젝트에서 `node_modules/` 디렉터리를 무시하면 두 가지 이점이 있습니다.

* 성능. 작은 파일이 많은 파일 트리는 일부 구성에서 높은 I/O 부하를 일으킬 수 있습니다.
* 다중 플랫폼. 호스트 OS나 아키텍처가 컨테이너와 다르면 컴파일된 아티팩트를 공유할 수 없습니다.

예를 들어 Node.js 프로젝트에서는 `node_modules/` 디렉터리를 동기화하지 않는 것이 좋습니다. JavaScript는 인터프리터 언어이지만 `npm` 패키지에는 플랫폼 간에 이식할 수 없는 네이티브 코드가 들어 있을 수 있습니다.

## 구성

`watch` 속성은 로컬 파일 변경에 따라 서비스를 자동으로 업데이트하는 방식을 제어하는 규칙 목록을 정의합니다.

각 규칙에는 `path` 패턴과 변경이 감지되었을 때 수행할 `action`이 필요합니다. `watch`에는 두 가지 동작이 있으며, `action`에 따라 추가 필드를 사용할 수 있거나 필수일 수 있습니다.

Watch 모드는 다양한 언어와 프레임워크에서 사용할 수 있습니다. 구체적인 경로와 규칙은 프로젝트마다 다르지만 개념은 같습니다.

### 사전 요구 사항

`watch`가 제대로 동작하려면 일반적인 실행 파일이 필요합니다. 서비스 이미지에 다음 바이너리가 있는지 확인하세요.

* stat
* mkdir
* rmdir

`watch`가 파일을 업데이트하려면 컨테이너의 `USER`가 대상 경로에 쓸 수 있어야 합니다. 일반적인 패턴은 Dockerfile의 `COPY` 지시어로 초기 콘텐츠를 컨테이너에 복사하는 것입니다. 구성된 사용자가 이런 파일을 소유하게 하려면 `COPY --chown` 플래그를 사용하세요.

```dockerfile
# Run as a non-privileged user
FROM node:18
RUN useradd -ms /bin/sh -u 1001 app
USER app

# Install dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install

# Copy source files into application directory
COPY --chown=app:app . /app
```

### `action`

#### Sync

`action`을 `sync`로 설정하면 Compose는 호스트의 파일 변경 사항이 서비스 컨테이너 안의 해당 파일과 자동으로 일치하게 합니다.

`sync`는 "핫 리로드"나 그에 준하는 기능을 지원하는 프레임워크에 적합합니다.

더 일반적으로 많은 개발 사용 사례에서 바인드 마운트 대신 `sync` 규칙을 사용할 수 있습니다.

#### Rebuild

`action`을 `rebuild`로 설정하면 Compose는 BuildKit으로 새 이미지를 자동으로 빌드하고 실행 중인 서비스 컨테이너를 교체합니다.

이 동작은 `docker compose up --build <svc>`를 실행하는 것과 같습니다.

Rebuild는 컴파일 언어나, 전체 이미지 다시 빌드가 필요한 특정 파일(예: `package.json`)의 변경에 대한 대체 수단으로 적합합니다.

!!! note "Note"

    서비스를 다시 빌드하면 이전 이미지 버전은 댕글링 상태가 됩니다. 기본적으로 Compose는 사용하지 않는 레이어가 쌓이지 않도록 다시 빌드할 때마다 이렇게 대체된 댕글링 이미지를 제거합니다. 이를 유지하려면 `docker compose watch --prune=false`를 사용하세요.

#### Sync + Restart

`action`을 `sync+restart`로 설정하면 Compose는 변경 사항을 서비스 컨테이너와 동기화하고 컨테이너를 다시 시작합니다.

`sync+restart`는 구성 파일이 바뀌어 이미지를 다시 빌드할 필요 없이 서비스 컨테이너의 주 프로세스만 다시 시작하면 될 때 적합합니다. 예를 들어 데이터베이스 구성이나 `nginx.conf` 파일을 업데이트할 때 잘 동작합니다.

!!! tip "Tip"

    [이미지 레이어 캐싱](../../build/cache/index.md)과 [다단계 빌드](../../build/building/multi-stage.md)로 빠르게 증분 재빌드할 수 있도록 `Dockerfile`을 최적화하세요.

### `path`와 `target`

`target` 필드는 경로가 컨테이너에 매핑되는 방식을 제어합니다.

`path: ./app/html`이고 `./app/html/index.html`이 변경된 경우는 다음과 같습니다.

* `target: /app/html` -> `/app/html/index.html`
* `target: /app/static` -> `/app/static/index.html`
* `target: /assets` -> `/assets/index.html`

### `ignore`

`ignore` 패턴은 프로젝트 디렉터리가 아니라 현재 `watch` 동작에 정의된 `path`를 기준으로 합니다. 다음 예 1에서 무시 경로는 `path` 속성에 지정된 `./web` 디렉터리를 기준으로 합니다.

### `initial_sync`

`sync+x` 동작을 사용할 때 `initial_sync` 속성은 새 감시 세션을 시작하기 전에 정의된 `path`에 속한 파일이 최신 상태인지 확인하도록 Compose에 지시합니다.

## 예 1

이 최소 예제는 다음 구조의 Node.js 애플리케이션을 대상으로 합니다.

```text
myproject/
├── web/
│   ├── App.jsx
│   ├── index.js
│   └── node_modules/
├── Dockerfile
├── compose.yaml
└── package.json
```

```yaml
services:
  web:
    build: .
    command: npm start
    develop:
      watch:
        - action: sync
          path: ./web
          target: /src/web
          initial_sync: true
          ignore:
            - node_modules/
        - action: rebuild
          path: package.json
```

이 예에서 `docker compose up --watch`를 실행하면 프로젝트 루트의 `Dockerfile`로 빌드한 이미지를 사용해 `web` 서비스의 컨테이너가 시작됩니다. `web` 서비스는 명령으로 `npm start`를 실행하며, 이는 번들러(Webpack, Vite, Turbopack 등)에서 핫 모듈 리로드를 활성화한 애플리케이션의 개발 버전을 시작합니다.

서비스가 올라오면 watch 모드가 대상 디렉터리와 파일을 모니터링하기 시작합니다. 그러면 `web/` 디렉터리의 소스 파일이 바뀔 때마다 Compose가 그 파일을 컨테이너 안 `/src/web` 아래의 해당 위치로 동기화합니다. 예를 들어 `./web/App.jsx`는 `/src/web/App.jsx`로 복사됩니다.

파일이 복사되면 번들러는 다시 시작하지 않고 실행 중인 애플리케이션을 업데이트합니다.

이 경우 `ignore` 규칙은 `myproject/node_modules/`가 아니라 `myproject/web/node_modules/`에 적용됩니다.

소스 코드 파일과 달리 새 의존성을 추가하는 일은 즉석에서 할 수 없으므로, `package.json`이 바뀔 때마다 Compose는 이미지를 다시 빌드하고 `web` 서비스 컨테이너를 다시 만듭니다.

이 패턴은 Flask를 사용하는 Python처럼 많은 언어와 프레임워크에 적용할 수 있습니다. Python 소스 파일은 동기화할 수 있지만 `requirements.txt`의 변경은 다시 빌드를 트리거해야 합니다.

## 예 2

앞의 예를 `sync+restart`를 보여 주도록 바꾸면 다음과 같습니다.

```yaml
services:
  web:
    build: .
    command: npm start
    develop:
      watch:
        - action: sync
          path: ./web
          target: /app/web
          ignore:
            - node_modules/
        - action: sync+restart
          path: ./proxy/nginx.conf
          target: /etc/nginx/conf.d/default.conf

  backend:
    build:
      context: backend
      target: builder
```

이 설정은 Docker Compose의 `sync+restart` 동작을 사용해 프런트엔드 웹 서버와 백엔드 서비스가 있는 Node.js 애플리케이션을 효율적으로 개발하고 테스트하는 방법을 보여 줍니다. 이 구성은 애플리케이션 코드와 구성 파일의 변경 사항이 빠르게 동기화되어 적용되게 하며, 변경 사항을 반영하기 위해 필요에 따라 `web` 서비스를 다시 시작합니다.

## `watch` 사용하기

1. `compose.yaml`의 서비스 하나 이상에 `watch` 섹션을 추가합니다.
2. `docker compose up --watch`를 실행해 Compose 프로젝트를 빌드하고 시작한 다음 파일 감시 모드를 시작합니다.
3. 선호하는 IDE나 편집기로 서비스 소스 파일을 편집합니다.

!!! note "Note"

    애플리케이션 로그가 (재)빌드 로그와 파일 시스템 동기화 이벤트와 섞이는 것을 원하지 않으면 전용 `docker compose watch` 명령으로도 watch를 사용할 수 있습니다.

!!! tip "Tip"

    Compose `watch`의 시연은 [`dockersamples/avatars`](https://github.com/dockersamples/avatars)나 [Docker 문서의 로컬 설정](https://github.com/docker/docs/blob/main/CONTRIBUTING.md)을 확인하세요.

## 레퍼런스

- [Compose Develop 명세](../../reference/compose-file/develop.md)
