<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/export/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 조직 저장소를 CSV로 내보내기

이 안내에서는 비공개 저장소를 포함해 Docker Hub 조직의 전체 저장소 목록을 내보내는 방법을 설명합니다. 관리자 계정의 개인 액세스 토큰(PAT)을 사용해 Docker Hub API에 인증하고, 보고나 분석을 위해 저장소 세부 정보를 CSV 파일로 내보냅니다.

내보낸 데이터에는 저장소 이름, 공개 상태, 마지막 업데이트 날짜, 풀 횟수, 별 개수가 포함됩니다.

## 사전 요구 사항

시작하기 전에 다음이 준비되어 있는지 확인하세요.

- Docker Hub 조직에 대한 관리자 접근 권한
- API 요청을 하기 위해 설치된 `curl`
- JSON을 구문 분석하기 위해 설치된 `jq`
- CSV를 볼 스프레드시트 애플리케이션

## 개인 액세스 토큰 만들기

조직의 저장소에 접근할 수 있는 사용자 계정에서 [개인 액세스 토큰을 만듭니다](https://docs.docker.com/security/access-tokens/personal-access-tokens/). 토큰을 만들 때 저장소를 나열할 수 있도록 최소한 **Read-only** 접근 권한을 선택합니다.

!!! important "Important"

    조직의 멤버인 사용자 계정의 PAT를 사용하세요. 소유자 역할이 있는 사용자는 모든 조직 저장소를 내보낼 수 있습니다. 멤버는 접근 권한이 있는 저장소만 내보낼 수 있습니다.

## Docker Hub API로 인증하기

개인 액세스 토큰을 이후 API 요청에 사용할 JWT bearer 토큰으로 교환합니다.

1. Docker Hub 사용자 이름, 조직 이름, 개인 액세스 토큰을 변수로 설정합니다.

    ```bash
    USERNAME="<your-docker-username>"
    ORG="<org-name>"
    PAT="<your_personal_access_token>"
    ```

2. 인증 엔드포인트를 호출해 JWT를 가져옵니다.

    ```bash
    TOKEN=$(
      curl -s https://hub.docker.com/v2/auth/token \
        -H 'Content-Type: application/json' \
        -d "{\"identifier\":\"$USERNAME\",\"secret\":\"$PAT\"}" \
      | jq -r '.access_token'
    )
    ```

3. 토큰을 성공적으로 가져왔는지 확인합니다.

    ```console
    $ echo "Got JWT: ${#TOKEN} chars"
    ```

이 JWT를 이후 모든 API 호출의 `Authorization` 헤더에서 Bearer 토큰으로 사용합니다.

## 모든 저장소 가져오기

Docker Hub API는 저장소 목록을 페이지로 나눕니다. 이 스크립트는 모든 페이지를 가져와 결과를 결합합니다.

1. 페이지 크기와 초기 API 엔드포인트를 설정합니다.

    ```bash
    PAGE_SIZE=100
    URL="https://hub.docker.com/v2/namespaces/$ORG/repositories?page_size=$PAGE_SIZE"
    ```

2. 모든 결과를 페이지별로 가져옵니다.

    ```bash
    ALL=$(
      while [ -n "$URL" ] && [ "$URL" != "null" ]; do
        RESP=$(curl -s "$URL" -H "Authorization: Bearer $TOKEN")
        echo "$RESP" | jq -c '.results[]'
        URL=$(echo "$RESP" | jq -r '.next')
      done | jq -s '.'
    )
    ```

3. 가져온 저장소 수를 확인합니다.

    ```console
    $ echo "$ALL" | jq 'length'
    ```

스크립트는 페이지 처리가 완료될 때까지 각 응답의 `next` URL을 계속 요청합니다.

## CSV로 내보내기

스프레드시트 애플리케이션에서 열 수 있도록 저장소 세부 정보가 담긴 CSV 파일을 생성합니다.

다음 명령을 실행해 `repos.csv`를 만듭니다.

```bash
echo "$ALL" | jq -r '
  (["namespace","name","is_private","last_updated","pull_count","star_count"] | @csv),
  (.[] | [
    .namespace, .name, .is_private, .last_updated, (.pull_count//0), (.star_count//0)
  ] | @csv)
' > repos.csv
```

내보내기가 완료되었는지 확인합니다.

```console
$ echo "Rows:" $(wc -l < repos.csv)
```

선호하는 스프레드시트 애플리케이션에서 `repos.csv` 파일을 열어 저장소 데이터를 보고 분석합니다.

## 문제 해결

### 공개 저장소만 표시되는 경우

개인 액세스 토큰과 연결된 Docker Hub 계정에 조직의 비공개 저장소에 대한 접근 권한이 없을 수 있습니다.

이 문제를 해결하는 방법은 다음과 같습니다.

1. 계정이 조직의 멤버인지 확인합니다.
2. 계정에 적절한 권한(소유자 또는 멤버 역할)이 있는지 확인합니다.
3. 개인 액세스 토큰에 충분한 접근 권한이 있는지 확인합니다.
4. JWT를 다시 생성하고 내보내기를 다시 시도합니다.

### API가 403을 반환하거나 필드가 누락되는 경우

개인 액세스 토큰을 직접 사용하지 않고 `/v2/auth/token` 엔드포인트에서 받은 JWT를 `Authorization` 헤더의 Bearer 토큰으로 사용하고 있는지 확인합니다.

인증을 확인합니다.

```console
$ curl -s "https://hub.docker.com/v2/namespaces/$ORG/repositories?page_size=1" \
  -H "Authorization: Bearer $TOKEN" | jq
```

오류가 반환되면 인증 단계를 다시 실행해 새 JWT를 가져옵니다.
