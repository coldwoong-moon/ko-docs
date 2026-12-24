<!-- 원문: https://docs.docker.com/desktop/features/vmm/performance-checks/compose-startup/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 다중 서비스 Compose 시작 시간 측정하기

이 점검은 프로젝트로 돌아와 전체 로컬 환경을 다시 시작할 때의 대기 시간을 측정합니다. 컨테이너는 사라졌지만 디스크의 데이터베이스는 남아 있는 상태입니다. 특정 커밋에 고정된 Supabase의 자체 호스팅 Compose 설정을 사용하며, PostgreSQL과 게이트웨이를 포함한 11개의 서비스로 구성됩니다.

이미지 다운로드, 데이터베이스 초기화, 알려진 행 하나 쓰기, 데이터를 유지한 채 스택 중지하기와 같은 느린 준비 작업은 시간 측정 전에 이루어집니다. 시간을 측정하는 부분에서는 스택을 다시 올리며, 게이트웨이를 통한 HTTP 요청이 해당 행을 반환하면 끝납니다. 스택이 정상(healthy) 상태인 것만으로는 충분하지 않습니다. 타이머는 데이터가 돌아올 때까지 실행됩니다.

결과는 머신에서의 실제 경과 시간입니다. 매번 실행하기 전에 전체 준비 과정을 반복하세요. 같은 스택을 두 번째로 시작하면 워밍된 캐시를 측정하게 됩니다.

소요 시간을 측정하는 방법과 점검을 반복하는 방법은 [성능 점검](index.md)을 참고하세요.

## 추가 사전 요구 사항

- Docker Compose v2.24.4 이상
- `curl`이 설치되어 있어야 합니다.
- 이미지를 위한 약 12 GB의 여유 디스크 공간
- localhost의 포트 `18000`이 비어 있어야 합니다. 이 점검은 자체 컨테이너 이름과
    Compose 프로젝트 이름을 사용하므로 기존 Supabase 스택에 영향을 주지 않습니다.
    해당 이름이나 포트를 사용하는 것이 있으면 모두 중지하세요.

## 점검 실행하기

1. 고정된 Compose 설정을 가져옵니다.

    ```console
    $ mkdir -p ~/perfcheck/compose-startup && cd ~/perfcheck/compose-startup

    $ rm -rf fixture && mkdir fixture
    $ git init -q fixture/repo
    $ git -C fixture/repo remote add origin https://github.com/supabase/supabase.git
    $ git -C fixture/repo fetch -q --depth=1 origin 86854671e95be31e24fa0785cded0579fe692fcb
    $ git -C fixture/repo checkout -q --detach FETCH_HEAD
    ```

2. 재정의 파일을 추가합니다. 이 파일은 컨테이너의 이름을 바꾸고, 게이트웨이를 포트
    18000으로 옮기고, 한 서비스가 포트를 게시하지 않게 하고, 데이터베이스를 명명된
    볼륨에 둡니다. `!override` 표시를 사용하려면 Compose 2.24.4 이상이 필요합니다.

    ```console
    $ cat > fixture/repo/docker/docker-compose.perfcheck.yml <<'EOF'
    services:
      studio:
        container_name: perfcheck-supabase-studio
      kong:
        container_name: perfcheck-supabase-kong
        ports: !override
          - "127.0.0.1:18000:8000/tcp"
      auth:
        container_name: perfcheck-supabase-auth
      rest:
        container_name: perfcheck-supabase-rest
      realtime:
        container_name: perfcheck-supabase-realtime
      storage:
        container_name: perfcheck-supabase-storage
      imgproxy:
        container_name: perfcheck-supabase-imgproxy
      meta:
        container_name: perfcheck-supabase-meta
      functions:
        container_name: perfcheck-supabase-functions
      db:
        container_name: perfcheck-supabase-db
        volumes:
          - perfcheck-db-data:/var/lib/postgresql/data
      supavisor:
        container_name: perfcheck-supabase-supavisor
        ports: !override []
    volumes:
      perfcheck-db-data:
    EOF
    ```

3. 환경 파일을 작성합니다. 키는 Supabase가 공개한 데모 API 키입니다.
    만료일이 먼 미래이므로 결과는 점검을 실행하는 시점에 영향을 받지
    않습니다.

    ```console
    $ cd fixture/repo/docker

    $ ANON=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlLWRlbW8iLCJpYXQiOjE2NDE3NjkyMDAsImV4cCI6NDEwMjQ0NDgwMH0.ls8OqwV1EwDuvR9mnGLHB6UF60bOS8KI7Eb9oPaGl9M
    $ SERVICE=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoic2VydmljZV9yb2xlIiwiaXNzIjoic3VwYWJhc2UtZGVtbyIsImlhdCI6MTY0MTc2OTIwMCwiZXhwIjo0MTAyNDQ0ODAwfQ.MoxRoj5EjPmaLLdlpy5y7JhpP5IwLMDhHodKE58usYk

    $ sed -e "s|^ANON_KEY=.*|ANON_KEY=$ANON|" \
          -e "s|^SERVICE_ROLE_KEY=.*|SERVICE_ROLE_KEY=$SERVICE|" \
          .env.example > .env
    ```

4. Compose 명령을 위한 헬퍼를 정의합니다.

    ```bash
    compose() {
      docker compose --project-name perfcheck-supabase --env-file .env \
        --file docker-compose.yml --file docker-compose.perfcheck.yml "$@"
    }
    ```

5. 이전 시도에서 남은 것을 모두 제거하고, 이미지를 다운로드하고, 데이터베이스가
    초기화되도록 스택을 한 번 시작합니다. 이 단계는 시간을 측정하지 않습니다. 가장
    느린 단계이며 처음에는 약 12 GB를 다운로드합니다.

    ```console
    $ compose down --volumes --remove-orphans
    $ compose pull
    $ compose up -d --wait --no-build
    ```

6. 데이터베이스에 알려진 행 하나를 씁니다.

    ```console
    $ compose exec -T db psql -v ON_ERROR_STOP=1 -U postgres -d postgres \
      -c "CREATE TABLE public.perfcheck (value text PRIMARY KEY); INSERT INTO public.perfcheck (value) VALUES ('ready'); GRANT SELECT ON public.perfcheck TO service_role; NOTIFY pgrst, 'reload schema';"
    ```

7. HTTP로 해당 행을 읽을 수 있는지 확인합니다. 이 단계는 시간을 측정하지 않습니다. API
    계층이 새 테이블을 감지하는 동안 처음 몇 번의 시도는 404를 반환할 수 있습니다.

    ```console
    $ attempt=0
    $ until curl -fsS --connect-timeout 1 --max-time 2 \
        -H "apikey: $SERVICE" -H "Authorization: Bearer $SERVICE" \
        'http://127.0.0.1:18000/rest/v1/perfcheck?select=value' > response.json &&
        [ "$(tr -d '\r\n' < response.json)" = '[{"value":"ready"}]' ]; do
      attempt=$((attempt + 1)); [ "$attempt" -lt 30 ] ||
        { echo "PREPARATION FAILED - clean up and start this run again"; break; }
      sleep 1
    done
    ```

8. 데이터를 유지한 채 스택을 중지합니다.

    ```console
    $ compose down --remove-orphans
    ```

9. 시간을 측정할 명령을 실행합니다. 모든 서비스를 시작하고 행이 돌아올 때까지
    기다립니다.

    ```console
    $ time (
      compose up -d --wait --no-build &&
      attempt=0 &&
      until curl -fsS --connect-timeout 1 --max-time 2 \
          -H "apikey: $SERVICE" -H "Authorization: Bearer $SERVICE" \
          'http://127.0.0.1:18000/rest/v1/perfcheck?select=value' > response.json &&
          [ "$(tr -d '\r\n' < response.json)" = '[{"value":"ready"}]' ]; do
        attempt=$((attempt + 1)); [ "$attempt" -lt 30 ] || exit 1; sleep 1
      done
    )
    ```

    경과 시간을 기록합니다.

10. 실행이 유효한지 확인합니다. 시간을 측정한 블록은 오류 없이 끝나야 하며,
    `response.json`에는 정확히 다음 내용이 있어야 합니다.

    ```text
    [{"value":"ready"}]
    ```

11. 정리합니다. 실행이 실패했더라도 정리하세요. 실행 중인 채로 남은 스택은 이후의
    모든 측정에 영향을 줍니다.

    ```console
    $ compose down --volumes --remove-orphans
    $ cd ../../..
    $ rm -rf fixture
    ```

    Linux에서는 데이터베이스가 `fixture/repo/docker/volumes`에 root 소유의 파일을 씁니다. `rm -rf`로 제거할 수 없으면 먼저 권한을 변경하세요. 컨테이너가 사라진 후 `fixture/repo/docker`에서 다음을 실행합니다.

    ```console
    $ docker run --rm --user 0:0 --entrypoint sh \
      --volume "$PWD/volumes:/cleanup" supabase/postgres:17.6.1.136 \
      -c 'chmod -R a+rwX /cleanup'
    ```
