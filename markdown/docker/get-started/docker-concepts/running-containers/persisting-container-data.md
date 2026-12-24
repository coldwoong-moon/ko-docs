<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/docker-concepts/running-containers/persisting-container-data.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨테이너 데이터 유지하기

<iframe src="https://www.youtube.com/embed/10_2BjqB_Ls"></iframe>

## 설명

컨테이너가 시작되면 이미지가 제공하는 파일과 구성을 사용합니다. 각 컨테이너는 다른 컨테이너에 영향을 주지 않고 파일을 만들고, 수정하고, 삭제할 수 있습니다. 컨테이너를 삭제하면 이러한 파일 변경 사항도 함께 삭제됩니다.

컨테이너의 이러한 일시적인 특성은 훌륭하지만 데이터를 유지하고 싶을 때는 문제가 됩니다. 예를 들어 데이터베이스 컨테이너를 다시 시작할 때 빈 데이터베이스로 시작하고 싶지는 않을 것입니다. 그렇다면 파일을 어떻게 유지할까요?

### 컨테이너 볼륨

볼륨은 개별 컨테이너의 수명 주기를 넘어 데이터를 유지할 수 있게 해 주는 스토리지 메커니즘입니다. 컨테이너 안에서 컨테이너 밖으로 이어지는 바로 가기나 심볼릭 링크를 제공하는 것이라고 생각하면 됩니다.

예를 들어 `log-data`라는 볼륨을 만든다고 상상해 보세요.

```console
$ docker volume create log-data
```

다음 명령으로 컨테이너를 시작하면 볼륨이 컨테이너의 `/logs`에 마운트(연결)됩니다.

```console
$ docker run -d -p 80:80 -v log-data:/logs docker/welcome-to-docker
```

`log-data` 볼륨이 없으면 Docker가 자동으로 만듭니다.

컨테이너가 실행되는 동안 `/logs` 폴더에 쓰는 모든 파일은 컨테이너 밖의 이 볼륨에 저장됩니다. 컨테이너를 삭제하고 같은 볼륨을 사용하는 새 컨테이너를 시작해도 파일은 그대로 있습니다.

> **볼륨으로 파일 공유하기**
>
> 같은 볼륨을 여러 컨테이너에 연결해 컨테이너 간에 파일을 공유할 수 있습니다. 로그 집계, 데이터 파이프라인, 그 밖의 이벤트 기반 애플리케이션 같은 시나리오에서 유용할 수 있습니다.

### 볼륨 관리하기

볼륨은 컨테이너와 별개의 수명 주기를 가지며, 사용하는 데이터와 애플리케이션의 유형에 따라 꽤 커질 수 있습니다. 다음 명령은 볼륨을 관리하는 데 유용합니다.

- `docker volume ls` - 모든 볼륨을 나열합니다.
- `docker volume rm <volume-name-or-id>` - 볼륨을 제거합니다(볼륨이 어떤 컨테이너에도 연결되어 있지 않을 때만 동작합니다).
- `docker volume prune` - 사용하지 않는(연결되지 않은) 모든 볼륨을 제거합니다.

## 실습해 보기

이 가이드에서는 볼륨을 만들고 사용해 Postgres 컨테이너가 만든 데이터를 유지하는 연습을 합니다. 데이터베이스가 실행되면 `/var/lib/postgresql` 디렉터리에 파일을 저장합니다. 여기에 볼륨을 연결하면 데이터를 유지하면서 컨테이너를 여러 번 다시 시작할 수 있습니다.

### 볼륨 사용하기

1. Docker Desktop을 [내려받아 설치](../../get-docker.md)합니다.

2. 다음 명령으로 [Postgres 이미지](https://hub.docker.com/_/postgres)를 사용해 컨테이너를 시작합니다.

    ```console
    $ docker run --name=db -e POSTGRES_PASSWORD=secret -d -v postgres_data:/var/lib/postgresql postgres:18
    ```

    그러면 데이터베이스가 백그라운드에서 시작되고, 비밀번호가 구성되며, PostgreSQL이 데이터베이스 파일을 저장할 디렉터리에 볼륨이 연결됩니다.

3. 다음 명령으로 데이터베이스에 연결합니다.

    ```console
    $ docker exec -ti db psql -U postgres
    ```

4. PostgreSQL 명령줄에서 다음을 실행해 데이터베이스 테이블을 만들고 레코드 두 개를 삽입합니다.

    ```text
    CREATE TABLE tasks (
        id SERIAL PRIMARY KEY,
        description VARCHAR(100)
    );
    INSERT INTO tasks (description) VALUES ('Finish work'), ('Have fun');
    ```

5. PostgreSQL 명령줄에서 다음을 실행해 데이터베이스에 데이터가 있는지 확인합니다.

    ```text
    SELECT * FROM tasks;
    ```

    다음과 같은 출력이 표시됩니다.

    ```text
     id | description
    ----+-------------
      1 | Finish work
      2 | Have fun
    (2 rows)
    ```

6. 다음 명령을 실행해 PostgreSQL 셸을 종료합니다.

    ```console
    \q
    ```

7. 데이터베이스 컨테이너를 중지하고 제거합니다. 컨테이너가 삭제되어도 데이터는 `postgres_data` 볼륨에 유지된다는 점을 기억하세요.

    ```console
    $ docker stop db
    $ docker rm db
    ```

8. 유지된 데이터가 있는 같은 볼륨을 연결해 다음 명령으로 새 컨테이너를 시작합니다.

    ```console
    $ docker run --name=new-db -d -v postgres_data:/var/lib/postgresql postgres:18
    ```

    `POSTGRES_PASSWORD` 환경 변수가 생략된 것을 알아챘을 수 있습니다. 이 변수는 새 데이터베이스를 초기 설정할 때만 사용되기 때문입니다.

9. 다음 명령을 실행해 데이터베이스에 레코드가 여전히 있는지 확인합니다.

    ```console
    $ docker exec -ti new-db psql -U postgres -c "SELECT * FROM tasks"
    ```

### 볼륨 내용 보기

Docker Desktop Dashboard에서는 모든 볼륨의 내용을 볼 수 있고, 볼륨을 내보내고, 가져오고, 비우고, 삭제하고, 복제할 수 있습니다.

1. Docker Desktop Dashboard를 열고 **Volumes** 보기로 이동합니다. 이 보기에서 **postgres_data** 볼륨이 보여야 합니다.

2. **postgres_data** 볼륨의 이름을 선택합니다.

3. **Stored Data** 탭은 볼륨의 내용을 보여 주며 파일을 탐색할 수 있습니다. **Container in-use** 탭은 볼륨을 사용하는 컨테이너의 이름, 이미지 이름, 컨테이너가 사용하는 포트 번호, 대상을 표시합니다. 대상(target)은 볼륨의 파일에 접근할 수 있게 해 주는 컨테이너 안의 경로입니다. **Exports** 탭에서는 볼륨을 내보낼 수 있습니다. 파일을 두 번 클릭하면 내용을 보고 변경할 수 있습니다.

4. 파일을 마우스 오른쪽 버튼으로 클릭해 저장하거나 삭제합니다.

### 볼륨 제거하기

볼륨을 제거하려면 먼저 어떤 컨테이너에도 연결되어 있지 않아야 합니다. 이전 컨테이너를 제거하지 않았다면 다음 명령으로 제거합니다(`-f`는 컨테이너를 먼저 중지한 다음 제거합니다).

```console
$ docker rm -f new-db
```

볼륨을 제거하는 방법은 다음과 같이 몇 가지가 있습니다.

- Docker Desktop Dashboard에서 볼륨의 **Delete Volume** 옵션을 선택합니다.
- `docker volume rm` 명령을 사용합니다.

    ```console
    $ docker volume rm postgres_data
    ```

- `docker volume prune` 명령으로 사용하지 않는 모든 볼륨을 제거합니다.

    ```console
    $ docker volume prune
    ```

## 추가 자료

다음 자료는 볼륨에 대해 더 배우는 데 도움이 됩니다.

- [Docker에서 데이터 관리하기](../../../engine/storage/index.md)
- [볼륨](../../../engine/storage/volumes.md)
- [볼륨 마운트](../../../engine/containers/run.md#volume-mounts)

## 다음 단계

컨테이너 데이터를 유지하는 방법을 배웠으니 이제 로컬 파일을 컨테이너와 공유하는 방법을 배울 차례입니다.

[로컬 파일을 컨테이너와 공유하기](sharing-local-files.md)
