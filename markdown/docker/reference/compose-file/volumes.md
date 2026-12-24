<!-- 원문: https://docs.docker.com/reference/compose-file/volumes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose에서 볼륨 정의하고 관리하기

볼륨은 컨테이너 엔진이 구현하는 영속적인 데이터 저장소입니다. Compose는 서비스가 볼륨을 마운트하는 중립적인 방법과 볼륨을 인프라에 할당하는 구성 매개변수를 제공합니다. 최상위 `volumes` 선언을 사용하면 여러 서비스에서 재사용할 수 있는 이름 있는 볼륨을 구성할 수 있습니다.

여러 서비스에서 볼륨을 사용하려면 `services` 최상위 요소 안에서 [volumes](container-spec.md#volumes) 속성을 사용해 각 서비스에 명시적으로 접근 권한을 부여해야 합니다. `volumes` 속성에는 더 세밀하게 제어할 수 있는 추가 문법이 있습니다.

!!! tip "Tip"

    대규모 저장소나 모노레포, 또는 코드베이스 규모를 더 이상 감당하지 못하는 가상 파일 시스템을 사용하고 있나요? 이제 Compose는 [동기화된 파일 공유](https://docs.docker.com/desktop/features/synchronized-file-sharing/)를 활용해 바인드 마운트에 대한 파일 공유를 자동으로 만듭니다. 유료 구독으로 Docker에 로그인했는지, Docker Desktop의 설정에서 **Access experimental features**와 **Manage Synchronized file shares with Compose**를 모두 활성화했는지 확인하세요.

## 예

다음 예는 데이터베이스의 데이터 디렉터리를 주기적으로 백업할 수 있도록 `db-data`라는 볼륨으로 다른 서비스와 공유하는 두 서비스 설정을 보여 줍니다.

```yml
services:
  backend:
    image: example/database
    volumes:
      - db-data:/etc/data

  backup:
    image: backup-service
    volumes:
      - db-data:/var/lib/backup/data

volumes:
  db-data:
```

`db-data` 볼륨은 backup과 backend에 각각 `/var/lib/backup/data`와 `/etc/data` 컨테이너 경로로 마운트됩니다.

`docker compose up`을 실행하면 볼륨이 아직 없는 경우 만들어집니다. 이미 있으면 기존 볼륨을 사용하며, Compose 외부에서 수동으로 삭제되었다면 다시 만듭니다.

## 속성

최상위 `volumes` 섹션 아래의 항목은 비어 있을 수 있으며, 이 경우 볼륨을 만들 때 컨테이너 엔진의 기본 구성을 사용합니다. 선택적으로 다음 키로 구성할 수 있습니다.

### `driver`

사용할 볼륨 드라이버를 지정합니다. 드라이버를 사용할 수 없으면 Compose는 오류를 반환하고 애플리케이션을 배포하지 않습니다.

```yml
volumes:
  db-data:
    driver: foobar
```

### `driver_opts`

`driver_opts`는 이 볼륨의 드라이버에 전달할 옵션 목록을 키-값 쌍으로 지정합니다. 옵션은 드라이버에 따라 다릅니다.

```yml
volumes:
  example:
    driver_opts:
      type: "nfs"
      o: "addr=10.40.0.199,nolock,soft,rw"
      device: ":/docker/example"
```

이름 있는 바인드 마운트가 필요하면 `driver_opts`와 함께 `local` 드라이버를 사용하세요. 이 패턴은 Compose 볼륨에 안정적인 이름을 부여하면서 특정 호스트 경로에 매핑합니다.

```yaml
volumes:
  app-data:
    driver: local
    driver_opts:
      type: none
      o: bind
      device: /srv/app-data # must be the absolute host path and already exist
```

`type`, `o`, `device` 키는 로컬 드라이버로 그대로 전달됩니다. 단일 서비스에서 한 번만 쓰는 호스트 경로 마운트는 [바인드 마운트](../../engine/storage/bind-mounts.md)를 참고하세요.

### `external`

`true`로 설정한 경우는 다음과 같습니다.

- `external`은 이 볼륨이 플랫폼에 이미 존재하고 수명 주기가 애플리케이션의 수명 주기 외부에서 관리됨을 지정합니다. 그러면 Compose는 볼륨을 만들지 않으며, 볼륨이 존재하지 않으면 오류를 반환합니다.
- `name`을 제외한 다른 모든 속성은 의미가 없습니다. Compose가 다른 속성을 감지하면 Compose 파일을 유효하지 않은 것으로 거부합니다.

다음 예에서 Compose는 `{project_name}_db-data`라는 볼륨을 만들려고 하는 대신 단순히 `db-data`라는 기존 볼륨을 찾아 `backend` 서비스의 컨테이너에 마운트합니다.

```yml
services:
  backend:
    image: example/database
    volumes:
      - db-data:/etc/data

volumes:
  db-data:
    external: true
```

### `labels`

`labels`는 볼륨에 메타데이터를 추가하는 데 사용됩니다. 배열이나 딕셔너리를 사용할 수 있습니다.

레이블이 다른 소프트웨어가 사용하는 레이블과 충돌하지 않도록 역방향 DNS 표기법을 사용하는 것이 좋습니다.

```yml
volumes:
  db-data:
    labels:
      com.example.description: "Database volume"
      com.example.department: "IT/Ops"
      com.example.label-with-empty-value: ""
```

```yml
volumes:
  db-data:
    labels:
      - "com.example.description=Database volume"
      - "com.example.department=IT/Ops"
      - "com.example.label-with-empty-value"
```

Compose는 `com.docker.compose.project`와 `com.docker.compose.volume` 레이블을 설정합니다.

!!! note "Note"

    여기에 정의된 레이블은 이름 있는 볼륨에만 적용됩니다. 볼륨 자원에 저장되며 `docker volume inspect`로 볼 수 있습니다. 바인드 마운트에는 적용되지 않으며 마운트 의미를 바꾸지 않습니다.

### `name`

`name`은 볼륨의 사용자 지정 이름을 설정합니다. name 필드는 특수 문자가 들어 있는 볼륨을 참조하는 데 사용할 수 있습니다. 이름은 그대로 사용되며 스택 이름으로 범위가 지정되지 않습니다.

```yml
volumes:
  db-data:
    name: "my-app-data"
```

이렇게 하면 조회 이름을 Compose 파일의 매개변수로 만들 수 있으므로, 볼륨의 모델 ID는 하드 코딩되지만 플랫폼의 실제 볼륨 ID는 배포하는 동안 런타임에 설정됩니다.

예를 들어 `.env` 파일에 `DATABASE_VOLUME=my_volume_001`이 있다면 다음과 같습니다.

```yml
volumes:
  db-data:
    name: ${DATABASE_VOLUME}
```

`docker compose up`을 실행하면 `my_volume_001`이라는 볼륨을 사용합니다.

`external` 속성과 함께 사용할 수도 있습니다. 즉 플랫폼에서 실제 볼륨을 조회하는 데 사용하는 이름을 Compose 파일 안에서 볼륨을 참조하는 데 사용하는 이름과 별도로 설정합니다.

```yml
volumes:
  db-data:
    external: true
    name: actual-name-of-volume
```
