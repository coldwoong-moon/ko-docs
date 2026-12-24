<!-- 원문: https://pip.pypa.io/en/stable/topics/secure-installs.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 안전한 설치

기본적으로 pip은 원격 변조를 방지하기 위한 검사를 수행하지 않으며, 배포판의 임의 코드를 실행합니다. 하지만 이러한 동작을 바꾸어 더 안전한 설치 메커니즘을 제공하는 방식으로 pip을 사용할 수 있습니다.

다음과 같이 하면 됩니다.

- [`--require-hashes`](../cli/pip_download.md#cmdoption-require-hashes)를 전달하여 [해시 검사 모드](#hash-checking-mode)를 활성화합니다
- [`--only-binary :all:`](../cli/pip_download.md#cmdoption-only-binary)를 전달하여 소스 배포판을 허용하지 않습니다

## 해시 검사 모드

버전 8.0에 추가.

이 모드는 requirements.txt 파일에 포함된 로컬 해시를 사용하여 원격 변조와 네트워크 문제로부터 보호합니다. 이 해시는 `--hash` [요구 사항별 옵션](../reference/requirements-file-format.md#per-requirement-options)을 사용하여 지정합니다.

해시 검사는 전부 아니면 전무입니다. *어느* 요구 사항에든 `--hash`를 지정하면 이 모드가 전역으로 활성화됩니다.

패키지의 해시를 추가하려면 다음과 같이 해당 줄에 추가합니다.

```python
FooProject == 1.2 \
  --hash=sha256:2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824 \
  --hash=sha256:486ea46224d1bb4fb680f34f7c9ad96a8f24ec88be73ea8e5a6c65260e9cb8a7
```

### 추가 제한 사항

- *모든* 요구 사항에 해시가 필요합니다.

  일부만 해시가 있는 요구 사항 파일은 거의 쓸모가 없으며 오류일 가능성이 높기 때문입니다. 악의적인 행위자가 해시가 없는 요구 사항 중 하나를 통해 설치에 나쁜 코드를 끼워 넣을 수 있습니다.

  URL 형식 요구 사항에 `#md5=...` 구문으로 포함된 해시도 (레거시 이유로 해시 강도와 관계없이) 이 규칙을 충족하지만, 가능하면 sha256처럼 더 강력한 해시를 사용해야 합니다.
- *모든* 의존성에 해시가 필요합니다.

  요구 사항 파일에 명시되고 해시되지 않은 의존성이 있으면 오류가 발생합니다.
- 요구 사항은 고정되어야 합니다(URL이나 파일 시스템 경로로 지정하거나 `==` 사용).

  이는 요구 사항 지정자와 일치하는 새 버전이 릴리스될 때 예상치 못한 해시 불일치가 발생하는 것을 방지합니다.

### 해시 검사 모드 강제하기

`--require-hashes` 명령줄 옵션을 전달하여 해시 검사 모드를 강제로 활성화할 수 있습니다.

이는 배포 스크립트에서 요구 사항 파일의 작성자가 해시를 제공했는지 확인하는 데 유용할 수 있습니다. 가져온 패키지의 해시를 보여주므로 해시 목록을 처음 만드는 편리한 방법이기도 합니다. 각 패키지에 대해 선호되는 아카이브만 가져오므로, 바이너리와 소스 배포판이 모두 있는 경우처럼 다른 아카이브의 해시는 [pip hash](../cli/pip_hash.md#pip-hash)를 사용하여 추가해야 할 수 있습니다.

### 해시 검사 모드의 자동 적용 비활성화하기

버전 26.2에 추가.

기본적으로 요구 사항 중 하나 이상에 해시가 있으면 모든 요구 사항에 해시가 필요해집니다. 이 동작 때문에 특히 해시된 요구 사항을 로컬 디렉터리나 VCS URL과 함께 사용할 수 없습니다.

이런 사용 사례를 돕기 위해 `--no-require-hashes` 플래그로 이 메커니즘을 비활성화할 수 있습니다. 그러면 해시가 제공된 요구 사항에 대해서만 해시를 검증합니다.

### 해시 알고리즘

현재 권장되는 해시 알고리즘은 sha256이지만, `hashlib`가 지원하는 모든 알고리즘을 포함하여 더 강력한 것도 허용됩니다. 하지만 잘못된 안전감을 주지 않도록 md5, sha1, sha224처럼 더 약한 것은 제외됩니다.

### 패키지당 여러 해시

각 패키지에 여러 해시를 사용할 수 있습니다. 패키지가 다양한 플랫폼용 바이너리 배포판을 제공하거나 바이너리와 소스 배포판을 모두 허용하는 것이 중요할 때 필요합니다.

### 캐싱과의 상호작용

버전 23.1에서 변경: [로컬에서 빌드한 휠 캐시](caching.md#wheel-caching)는 해시 검사 모드에서도 사용됩니다.

해시 검사 모드에서 로컬로 빌드한 휠의 캐시로 설치할 때, pip은 휠을 빌드하는 데 사용한 원래 소스 배포판의 해시와 대조하여 검증합니다. 이 원래 해시는 각 캐시 항목에 저장된 `origin.json` 파일에서 얻습니다.

### PyPI(또는 다른 인덱스 서버)의 해시 사용하기

PyPI(와 일부 다른 인덱스 서버)는 각 다운로드 URL의 프래그먼트 부분에 `#sha256=123...`과 같이 배포판의 해시를 제공하며, pip은 다운로드 손상을 방지하기 위해 이를 확인합니다.

여기서는 `hashlib`의 지원이 보장되는 다른 해시 알고리즘인 sha1, sha224, sha384, sha256, sha512도 지원됩니다. 이 해시는 원격에서 온 것이므로 변조를 막는 데 유용하지 않으며, 따라서 모든 패키지에 로컬 해시가 있어야 한다는 `--require-hashes`의 요구를 충족하지 않습니다.

## 반복 가능한 설치

해시 검사 모드는 [pip download](../cli/pip_download.md#pip-download)와 [pip wheel](../cli/pip_wheel.md#pip-wheel)에서도 작동합니다. 해시 검사 모드와 다른 반복 가능성 전략의 비교는 [반복 가능한 설치](repeatable-installs.md)를 참고하세요.

## setuptools를 직접 사용하지 않기

`python setup.py install`, `python setup.py develop`, `easy_install`을 호출하는 등 setuptools의 사용 중단된 인터페이스를 직접 사용하여 실제 프로젝트를 설치하면 모든 보안 작업이 무효가 될 수 있으니 주의하세요.

이들은 요구 사항 파일에서 빠뜨린 것을 검사 없이 기꺼이 내려받으며, 프로젝트가 발전함에 따라 빠뜨리기 쉽습니다. 안전을 위해 pip과 [`--no-deps`](../cli/pip_download.md#cmdoption-no-deps)를 사용하여 프로젝트를 설치하세요.

`python setup.py install` 대신 다음을 사용하세요.

LinuxMacOSWindows

```console
$ python -m pip install --no-deps .
```

```console
$ python -m pip install --no-deps .
```

```doscon
C:> py -m pip install --no-deps .
```

`python setup.py develop` 대신 다음을 사용하세요.

LinuxMacOSWindows

```console
$ python -m pip install --no-deps -e .
```

```console
$ python -m pip install --no-deps -e .
```

```doscon
C:> py -m pip install --no-deps -e .
```
