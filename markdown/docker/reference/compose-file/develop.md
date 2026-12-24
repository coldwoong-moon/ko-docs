<!-- 원문: https://docs.docker.com/reference/compose-file/develop/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose Develop 명세

!!! note "Note"

    이것은 Compose 명세의 선택적인 부분입니다.

Develop을 사용하면 Compose가 로컬 머신에서 애플리케이션을 실행하는 개발 사용 사례에 집중할 수 있습니다. "내부 루프"라고도 하는 로컬 워크플로의 속도를 높이기 위한 몇 가지 개발 훅도 지원합니다.

이 페이지에서는 Compose가 효율적으로 돕기 위해 동작하는 방식을 정의하고, Compose가 설정하는 개발 제약 조건과 워크플로를 정의합니다. Compose 파일 서비스의 일부에만 `develop` 하위 섹션이 필요할 수 있습니다.

## 설명을 위한 예

```yaml
services:
  frontend:
    image: example/webapp
    build: ./webapp
    develop:
      watch: 
        # sync static content
        - path: ./webapp/html
          action: sync
          target: /var/www
          ignore:
            - node_modules/

  backend:
    image: example/backend
    build: ./backend
    develop:
      watch: 
        # rebuild image and recreate service
        - path: ./backend/src
          action: rebuild
```

## 속성

`develop` 하위 섹션은 최적화된 워크플로로 서비스 개발을 돕기 위해 Compose가 적용하는 구성 옵션을 정의합니다.

### `watch`

`watch` 속성은 로컬 파일 변경에 따라 서비스를 자동으로 업데이트하는 방식을 제어하는 규칙 목록을 정의합니다. `watch`는 시퀀스이며, 시퀀스의 각 항목은 Compose가 소스 코드의 변경을 모니터링하기 위해 적용할 규칙을 정의합니다. 자세한 내용은 [Compose Watch 사용하기](../../compose/how-tos/file-watch.md)를 참고하세요.

#### `action`

`action`은 변경이 감지되었을 때 수행할 동작을 정의합니다. `action`에 설정할 수 있는 값은 다음과 같습니다.

- `rebuild`: Compose가 `build` 섹션을 바탕으로 서비스 이미지를 다시 빌드하고 업데이트된 이미지로 서비스를 다시 만듭니다.
- `restart`: Compose가 서비스 컨테이너를 다시 시작합니다.
- `sync`: Compose가 기존 서비스 컨테이너를 계속 실행하면서 `target` 속성에 따라 소스 파일을 컨테이너 내용과 동기화합니다.
- `sync+restart`: Compose가 `target` 속성에 따라 소스 파일을 컨테이너 내용과 동기화한 다음 컨테이너를 다시 시작합니다.
- `sync+exec`: Compose가 `target` 속성에 따라 소스 파일을 컨테이너 내용과 동기화한 다음 컨테이너 안에서 명령을 실행합니다.

#### `exec`

`exec`는 `action`이 `sync+exec`로 설정된 경우에만 의미가 있습니다. [서비스 훅](services.md#post_start)과 마찬가지로 `exec`는 컨테이너가 시작된 뒤 컨테이너 안에서 실행할 명령을 정의하는 데 사용됩니다.

- `command`: 컨테이너가 시작되면 실행할 명령을 지정합니다. 이 속성은 필수이며, 셸 형식이나 exec 형식을 선택해 사용할 수 있습니다.
- `user`: 명령을 실행할 사용자입니다. 설정하지 않으면 주 서비스 명령과 같은 사용자로 명령을 실행합니다.
- `privileged`: 명령을 특권 접근으로 실행할 수 있게 합니다.
- `working_dir`: 명령을 실행할 작업 디렉터리입니다. 설정하지 않으면 주 서비스 명령과 같은 작업 디렉터리에서 실행합니다.
- `environment`: 명령을 실행할 환경 변수를 설정합니다. 명령은 서비스의 주 명령에 정의된 환경 변수를 상속하지만, 이 섹션에서 새 변수를 추가하거나 기존 변수를 재정의할 수 있습니다.

```yaml
services:
  frontend:
    image: ...
    develop:
      watch: 
        # sync content then run command to reload service without interruption
        - path: ./etc/config
          action: sync+exec
          target: /etc/config/
          exec:
            command: app reload
```

#### `ignore`

`ignore` 속성은 무시할 경로의 패턴 목록을 정의하는 데 사용됩니다. 패턴과 일치하거나 패턴과 일치하는 폴더에 속한 파일이 업데이트되어도 서비스를 다시 만들지 않습니다. 문법은 `.dockerignore` 파일과 같습니다.

- `*`는 파일 이름에서 0개 이상의 문자와 일치합니다.
- `?`는 파일 이름에서 단일 문자와 일치합니다.
- `*/*`는 임의의 이름을 가진 두 단계의 중첩 폴더와 일치합니다.
- `**`는 임의 개수의 중첩 폴더와 일치합니다.

빌드 컨텍스트에 `.dockerignore` 파일이 있으면 이 파일의 패턴이 `ignores` 파일의 암시적 내용으로 로드되고, Compose 모델에 설정된 값이 덧붙여집니다.

#### `include`

때로는 `ignore`로 감시하지 않을 파일을 선언하는 대신 감시할 파일을 선택하는 편이 더 쉽습니다.

`include` 속성은 감시 대상으로 고려할 경로의 패턴이나 패턴 목록을 정의하는 데 사용됩니다. 감시 규칙을 적용할 때 이 패턴과 일치하는 파일만 고려합니다. 문법은 `ignore`와 같습니다.

```yaml
services:
  backend:
    image: example/backend
    develop:
      watch: 
        # rebuild image and recreate service
        - path: ./src
          include: "*.go"  
          action: rebuild
```

!!! note "Note"

    많은 경우 `include` 패턴은 와일드카드(`*`) 문자로 시작합니다. 이 문자는 YAML 문법에서 [별칭 노드](https://yaml.org/spec/1.2.2/#alias-nodes)를 정의하는 특별한 의미가 있으므로 패턴 표현식을 따옴표로 묶어야 합니다.

#### `initial_sync`

`sync+x` 동작을 사용할 때는 새 감시 세션을 시작할 때 컨테이너 안의 파일이 최신 상태인지 확인하는 것이 유용할 수 있습니다.

`initial_sync` 속성은 서비스의 컨테이너가 이미 존재하는 경우 path 속성의 파일이 서비스 컨테이너 안에서 동기화되어 있는지 확인하도록 Compose 런타임에 지시합니다.

#### `path`

`path` 속성은 변경을 모니터링할 소스 코드의 경로(프로젝트 디렉터리 기준)를 정의합니다. 경로 안의 파일이 업데이트되고 `ignore` 규칙과 일치하지 않으면 구성된 동작이 트리거됩니다.

#### `target`

`target` 속성은 `action`이 `sync`로 구성된 경우에만 적용됩니다. `path` 안에서 변경된 파일이 컨테이너의 파일 시스템과 동기화되므로 컨테이너는 항상 최신 내용으로 실행됩니다.
