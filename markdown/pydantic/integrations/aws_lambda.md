<!-- 원문: https://docs.pydantic.dev/2.14/integrations/aws_lambda/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

`pydantic`은 AWS Lambda 함수와 잘 통합됩니다. 이 가이드에서는 AWS Lambda 함수에 `pydantic`을 설정하는 방법을 설명합니다.

## AWS Lambda 함수에 Python 라이브러리 설치하기

AWS Lambda 함수에서 Python 라이브러리를 활용하는 방법은 많이 있습니다. [AWS Lambda 문서](https://docs.aws.amazon.com/lambda/latest/dg/lambda-python.html)에 설명된 것처럼 가장 일반적인 접근 방식은 다음과 같습니다:

* [`.zip` 파일 아카이브](https://docs.aws.amazon.com/lambda/latest/dg/python-package.html)를 사용하여 코드와 의존성을 패키징하기
* [AWS Lambda 계층](https://docs.aws.amazon.com/lambda/latest/dg/python-layers.html)을 사용하여 여러 함수에서 라이브러리 공유하기
* [컨테이너 이미지](https://docs.aws.amazon.com/lambda/latest/dg/python-image.html)를 사용하여 코드와 의존성을 패키징하기

이 모든 접근 방식을 `pydantic`과 함께 사용할 수 있습니다. 가장 좋은 접근 방식은 구체적인 요구 사항과 제약에 따라 다릅니다. 컨테이너 이미지를 사용한 의존성 관리는 더 간단하므로 여기서는 처음 두 가지 경우를
더 깊이 다룹니다. 컨테이너 이미지를 사용한다면 `pydantic`을 설치하는 데 [이 댓글](https://github.com/pydantic/pydantic/issues/6557#issuecomment-1699456562)이 도움이 될 수 있습니다.

!!! tip
    여러 함수에서 `pydantic`을 사용한다면, 여러 함수에 걸쳐 라이브러리를 원활하게 공유할 수 있게 해 주는 AWS Lambda 계층을 고려해 볼 수 있습니다.

어떤 의존성 관리 접근 방식을 선택하든, 원활한 의존성 관리를 위해 다음 지침을 따르는 것이
좋습니다.

## AWS Lambda 함수에 `pydantic` 설치하기

코드와 의존성으로 `.zip` 파일 아카이브를 빌드하거나 Lambda 계층용 `.zip` 파일을 구성할 때는 로컬 가상 환경을 사용하여 의존성을 설치하고 관리할 가능성이 높습니다. `pip`을 사용한다면 이것이 조금 까다로울 수 있습니다. `pip`은 로컬 플랫폼용으로 컴파일된 휠을 설치하는데, 이는 Lambda 환경과 호환되지 않을 수 있기 때문입니다.

따라서 다음과 비슷한 명령을 사용할 것을 제안합니다:

```bash
pip install \
    --platform manylinux2014_x86_64 \  # (1)!
    --target=<your_package_dir> \  # (2)!
    --implementation cp \  # (3)!
    --python-version 3.10 \  # (4)!
    --only-binary=:all: \  # (5)!
    --upgrade pydantic  # (6)!
```

1. Lambda 런타임에 해당하는 플랫폼을 사용합니다.
2. 패키지를 설치할 디렉터리를 지정합니다(Lambda 계층의 경우 흔히 `python`).
3. CPython 구현을 사용합니다.
4. Python 버전은 Lambda 런타임과 호환되어야 합니다.
5. 이 플래그는 패키지가 미리 빌드된 바이너리 휠로 설치되도록 보장합니다.
6. `pydantic`의 최신 버전이 설치됩니다.

## 문제 해결

### 누락된 `pydantic_core` 모듈

다음

```output
no module named `pydantic_core._pydantic_core`
```

에러는 `pydantic`을 잘못 설치했음을 나타내는 흔한 문제입니다. 이 문제를 디버깅하려면 (실패하는 임포트 전에) 다음 단계를 시도해 볼 수 있습니다:

1. 설치된 `pydantic-core` 패키지의 내용을 확인하세요. 컴파일된 라이브러리와 그 타입 스텁이 모두 있나요?

    ```python {test="skip" lint="skip"}
    from importlib.metadata import files
    print([file for file in files('pydantic-core') if file.name.startswith('_pydantic_core')])
    """
    [PackagePath('pydantic_core/_pydantic_core.pyi'), PackagePath('pydantic_core/_pydantic_core.cpython-312-x86_64-linux-gnu.so')]
    """
    ```

    위에 출력된 것과 같은 두 개의 파일이 보여야 합니다. 컴파일된 라이브러리 파일의 확장자는 `.so` 또는 `.pyd`여야 하며, 이름은 OS와 Python 버전에 따라 다릅니다.

2. Lambda의 Python 버전이 위에서 찾은 컴파일된 라이브러리 버전과 호환되는지 확인하세요.

    ```python {test="skip" lint="skip"}
    import sysconfig
    print(sysconfig.get_config_var("EXT_SUFFIX"))
    #> '.cpython-312-x86_64-linux-gnu.so'
    ```

여기에 컴파일된 라이브러리와 같은 접미사가 보여야 합니다. 예를 들어 여기서는 접미사 `.cpython-312-x86_64-linux-gnu.so`가 실제로 `_pydantic_core.cpython-312-x86_64-linux-gnu.so`와 일치합니다.

이 두 가지 확인 결과가 일치하지 않으면, 빌드 단계에서 Lambda의 대상 플랫폼에 맞는 네이티브 코드가 설치되지 않은 것입니다. 빌드 단계를 조정하여 설치되는 라이브러리의 버전을 변경해야 합니다.

가장 가능성이 높은 에러는 다음과 같습니다:

* OS 또는 CPU 아키텍처가 일치하지 않습니다(예: darwin과 x86_64-linux-gnu). Lambda 의존성을 설치할 때 `pip install`에 올바른 `--platform` 인자를 전달하거나, 올바른 플랫폼의 linux docker 컨테이너 안에서 빌드해 보세요. 현재 가능한 플랫폼에는 `--platform manylinux2014_x86_64` 또는 `--platform manylinux2014_aarch64`가 포함되지만, 향후 Pydantic 메이저 릴리스에서 변경될 수 있습니다.

* Python 버전이 일치하지 않습니다(예: `cpython-310`과 `cpython-312`). `pip install`에 올바른 `--python-version` 인자를 전달하거나, 빌드에 사용되는 Python 버전을 변경해 보세요.

### `email-validator`의 패키지 메타데이터를 찾을 수 없음

Pydantic은 `importlib.metadata`의 `version`을 사용하여 설치된 `email-validator`의 [버전을 확인](https://github.com/pydantic/pydantic/pull/6033)합니다.
이 패키지 버전 관리 메커니즘은 Python에서 패키지 버전을 관리하는 업계 표준임에도 AWS Lambda와 다소 호환되지 않습니다. 이 문제를
해결하는 방법은 몇 가지가 있습니다:

serverless 프레임워크로 Lambda를 배포한다면, `email-validator` 패키지의 적절한 메타데이터가 배포 패키지에 포함되지 않았을 가능성이 높습니다. [`serverless-python-requirements`](https://github.com/serverless/serverless-python-requirements/tree/master) 같은 도구는
패키지 크기를 줄이기 위해 메타데이터를 제거합니다. `serverless.yml` 파일에서 `slim` 설정을 false로 설정하여 이 문제를 해결할 수 있습니다:

```yaml
pythonRequirements:
    dockerizePip: non-linux
    slim: false
    fileName: requirements.txt
```

이 해결책과 관련될 수 있는 다른 `slim` 설정에 대한 자세한 내용은 이 [블로그 게시물](https://biercoff.com/how-to-fix-package-not-found-error-importlib-metadata/)에서 읽을 수 있습니다.

코드나 의존성에 `.zip` 아카이브를 사용한다면, 패키지에 필요한 버전 메타데이터가 포함되어 있는지 확인하세요. 이를 위해 `.zip` 아카이브에 `email-validator` 패키지의 `dist-info` 디렉터리를 포함해야 합니다.

이 문제는 [`jsonschema`](https://github.com/python-jsonschema/jsonschema/issues/584) 같은 다른 인기 있는 python 라이브러리에서도 보고되었으므로,
거기에서도 이 문제와 가능한 해결책에 대해 더 읽어 볼 수 있습니다.

## 추가 자료

### 추가 디버깅 팁

AWS Lambda에 `pydantic`을 설치하는 데 여전히 어려움을 겪고 있다면, 다른 개발자들이 겪은 다양한 문제와 해결책을 다루는 [이 이슈](https://github.com/pydantic/pydantic/issues/6557)를 참고해 볼 수 있습니다.

### `event`와 `context` 데이터 검증하기

AWS Lambda 함수에서 `pydantic`을 사용하여 `event`와 `context` 데이터를 검증하는 방법에 대해 자세히 알아보려면 [블로그 게시물](https://pydantic.dev/articles/lambda-intro)을 확인하세요.

검증 실패는 Lambda에서 디버깅하기가 특히 까다롭습니다. 디버거를 연결할 수 없고, 실패를 일으킨 이벤트는
호출과 함께 사라지기 때문입니다. [Logfire](logfire.md)로 검증을 기록하면 실패한 각 검증이
구조화된 에러 및 거부된 값과 함께 저장되며,
[AWS Lambda 통합](https://pydantic.dev/docs/logfire/integrations/aws-lambda/)이
주변 호출을 포착합니다.
