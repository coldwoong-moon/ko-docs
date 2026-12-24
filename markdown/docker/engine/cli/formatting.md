<!-- 원문: https://docs.docker.com/engine/cli/formatting/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 명령과 로그 출력 형식 지정하기

Docker는 특정 명령과 로그 드라이버의 출력 형식을 조작하는 데 사용할 수 있는 [Go 템플릿](https://golang.org/pkg/text/template/)을 지원합니다.

Docker는 템플릿 요소를 조작하는 기본 함수 집합을 제공합니다. 이 예는 모두 `docker inspect` 명령을 사용하지만, 다른 많은 CLI 명령에도 `--format` 플래그가 있으며 많은 CLI 명령 레퍼런스에 출력 형식을 사용자 지정하는 예가 포함되어 있습니다.

!!! note "Note"

    `--format` 플래그를 사용할 때는 셸 환경에 주의해야 합니다. POSIX 셸에서는 작은따옴표를 사용해 다음을 실행할 수 있습니다.

    ```console
    $ docker inspect --format '{{join .Args " , "}}'
    ```

    그렇지 않고 Windows 셸(예: PowerShell)에서는 작은따옴표를 사용해야 하지만, 다음과 같이 매개변수 안의 큰따옴표를 이스케이프해야 합니다.

    ```console
    $ docker inspect --format '{{join .Args \" , \"}}'
    ```

## join

`join`은 문자열 목록을 이어 붙여 하나의 문자열을 만듭니다. 목록의 각 요소 사이에 구분자를 넣습니다.

```console
$ docker inspect --format '{{join .Args " , "}}' container
```

## table

`table`은 출력을 보려는 필드를 지정합니다.

```console
$ docker image list --format "table {{.ID}}\t{{.Repository}}\t{{.Tag}}\t{{.Size}}"
```

## json

`json`은 요소를 json 문자열로 인코딩합니다.

```console
$ docker inspect --format '{{json .Mounts}}' container
```

## lower

`lower`는 문자열을 소문자 표현으로 변환합니다.

```console
$ docker inspect --format "{{lower .Name}}" container
```

## split

`split`은 문자열을 구분자로 나눈 문자열 목록으로 만듭니다.

```console
$ docker inspect --format '{{split .Image ":"}}' container
```

## title

`title`은 문자열의 첫 문자를 대문자로 바꿉니다.

```console
$ docker inspect --format "{{title .Name}}" container
```

## upper

`upper`는 문자열을 대문자 표현으로 변환합니다.

```console
$ docker inspect --format "{{upper .Name}}" container
```

## pad

`pad`는 문자열에 공백 패딩을 추가합니다. 문자열 앞뒤에 추가할 공백 수를 지정할 수 있습니다.

```console
$ docker image list --format '{{pad .Repository 5 10}}'
```

이 예는 이미지 저장소 이름 앞에 공백 5개, 뒤에 공백 10개를 추가합니다.

## truncate

`truncate`는 문자열을 지정한 길이로 줄입니다. 문자열이 지정한 길이보다 짧으면 그대로 유지됩니다.

```console
$ docker image list --format '{{truncate .Repository 15}}'
```

이 예는 이미지 저장소 이름을 표시하며, 더 길면 처음 15자로 자릅니다.

## `println`

`println`은 각 값을 새 줄에 출력합니다.

```console
$ docker inspect --format='{{range .NetworkSettings.Networks}}{{println .IPAddress}}{{end}}' container
```

## 힌트

출력할 수 있는 데이터를 알아보려면 모든 내용을 json으로 표시합니다.

```console
$ docker container ls --format='{{json .}}'
```
