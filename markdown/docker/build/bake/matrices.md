<!-- 원문: https://docs.docker.com/build/bake/matrices/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 매트릭스 타깃

매트릭스 전략을 사용하면 지정한 매개변수에 따라 하나의 타깃을 여러 변형으로 분기할 수 있습니다. [GitHub Actions의 매트릭스 전략](https://docs.github.com/en/actions/using-jobs/using-a-matrix-for-your-jobs)과 비슷한 방식으로 동작합니다. 이를 사용해 Bake 정의의 중복을 줄일 수 있습니다.

matrix 속성은 매개변수 이름을 값의 목록에 매핑한 맵입니다. Bake는 가능한 각 값의 조합을 별도의 타깃으로 빌드합니다.

생성된 각 타깃은 고유한 이름을 가져야 합니다. 타깃 이름이 어떻게 해석되어야 하는지 지정하려면 name 속성을 사용합니다.

다음 예는 app 타깃을 `app-foo`와 `app-bar`로 해석합니다. 매트릭스 값으로 [타깃 빌드 단계](reference.md#targettarget)도 정의합니다.

```hcl title="docker-bake.hcl"
target "app" {
  name = "app-${tgt}"
  matrix = {
    tgt = ["foo", "bar"]
  }
  target = tgt
}
```

```console
$ docker buildx bake --print app
[+] Building 0.0s (0/0)
{
  "group": {
    "app": {
      "targets": [
        "app-foo",
        "app-bar"
      ]
    },
    "default": {
      "targets": [
        "app"
      ]
    }
  },
  "target": {
    "app-bar": {
      "context": ".",
      "dockerfile": "Dockerfile",
      "target": "bar"
    },
    "app-foo": {
      "context": ".",
      "dockerfile": "Dockerfile",
      "target": "foo"
    }
  }
}
```

## 릴리스 변형과 디버그 변형

빌드 인수와 태그에 매트릭스 값을 사용하면 서로 다른 이미지 변형을 만들 수 있습니다. `BUILD_MODE` 인수를 받는 Dockerfile이라면 다음과 같이 합니다.

```hcl title="docker-bake.hcl"
target "app" {
  name = "app-${mode}"
  matrix = {
    mode = ["release", "debug"]
  }
  args = {
    BUILD_MODE = mode
  }
  tags = ["docker.io/username/app:${mode}"]
}
```

파일을 내보낼 때는 다른 변형의 파일을 덮어쓰지 않도록 각 변형에 별도의 출력 디렉터리도 지정합니다. [빌드 아티팩트 내보내기](targets.md#export-build-artifacts)의 `bin` 타깃과 Dockerfile을 사용해 다음을 추가합니다.

```hcl title="docker-bake.hcl"
target "bin-all" {
  inherits = ["bin"]
  name = "bin-${mode}"
  matrix = {
    mode = ["release", "debug"]
  }
  args = {
    BUILD_MODE = mode
  }
  output = ["type=local,dest=build/bin/${mode}"]
}
```

```console
$ docker buildx bake --print app
$ docker buildx bake bin-all
```

`app-release`와 `app-debug` 타깃은 각각 `docker.io/username/app:release` 태그와 `docker.io/username/app:debug` 태그를 사용합니다. 아티팩트 타깃은 `build/bin/release/app`과 `build/bin/debug/app`에 씁니다.

## 여러 축

매트릭스에 여러 키를 지정해 여러 축으로 타깃을 분기할 수 있습니다. 여러 매트릭스 키를 사용하면 Bake는 가능한 모든 변형을 빌드합니다.

다음 예는 타깃 네 개를 빌드합니다.

- `app-foo-1-0`
- `app-foo-2-0`
- `app-bar-1-0`
- `app-bar-2-0`

```hcl title="docker-bake.hcl"
target "app" {
  name = "app-${tgt}-${replace(version, ".", "-")}"
  matrix = {
    tgt = ["foo", "bar"]
    version = ["1.0", "2.0"]
  }
  target = tgt
  args = {
    VERSION = version
  }
}
```

## 매트릭스 타깃별 여러 값

값 하나보다 많은 것으로 매트릭스를 구분하려면 맵을 매트릭스 값으로 사용할 수 있습니다. Bake는 각 맵에 대해 타깃을 만들며, 점 표기법으로 중첩된 값에 접근할 수 있습니다.

다음 예는 타깃 두 개를 빌드합니다.

- `app-foo-1-0`
- `app-bar-2-0`

```hcl title="docker-bake.hcl"
target "app" {
  name = "app-${item.tgt}-${replace(item.version, ".", "-")}"
  matrix = {
    item = [
      {
        tgt = "foo"
        version = "1.0"
      },
      {
        tgt = "bar"
        version = "2.0"
      }
    ]
  }
  target = item.tgt
  args = {
    VERSION = item.version
  }
}
```
