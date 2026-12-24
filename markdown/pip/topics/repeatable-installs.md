<!-- 원문: https://pip.pypa.io/en/stable/topics/repeatable-installs.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 반복 가능한 설치

Pip을 사용하여 다양한 수준의 반복 가능한 환경을 만들 수 있습니다. 이 페이지에서는 “반복 가능”의 의미를 점점 더 엄격하게 정의해 가며 살펴봅니다.

## 패키지 버전 고정하기

요구 사항 파일에서 의존성의 패키지 버전을 고정하면 새로 릴리스된 버전의 버그나 비호환성으로부터 보호받을 수 있습니다.

```python
SomePackage == 1.2.3
DependencyOfSomePackage == 4.5.6
```

참고

고정이란 `==` 연산자를 사용하여 패키지가 특정 버전이어야 한다고 요구하는 것을 말합니다.

고정된 패키지 버전을 담은 요구 사항 파일은 [pip freeze](../cli/pip_freeze.md#pip-freeze)를 사용하여 생성할 수 있습니다. 이렇게 하면 최상위 패키지뿐 아니라 그 전이 의존성도 모두 고정됩니다. [--no-deps](../cli/pip_install.md#install-no-deps)를 사용하여 설치하면 명시적으로 나열되지 않은 것이 설치되는 것을 막는 추가적인 안전장치가 됩니다.

이 전략은 구현하기 쉽고 OS와 아키텍처에 관계없이 작동합니다. 하지만 패키지를 가져오는 위치(예: PyPI)와 인증 기관 체인을 신뢰합니다. 또한 해당 위치가 버전을 올리지 않고 패키지가 변경되는 것을 허용하지 않는다는 점에 의존합니다. (PyPI는 이를 방지합니다.)

## 해시 검사

버전 번호를 고정하는 것 외에도, 내려받은 패키지를 검증할 해시를 추가할 수 있습니다.

```text
FooProject == 1.2 --hash=sha256:2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824
```

이는 PyPI나 HTTPS 인증서 체인이 침해되는 경우로부터 보호합니다. 또한 (이를 허용하는 인덱스에서) 버전 번호가 바뀌지 않은 채 패키지가 변경되는 것도 방지합니다. 이 접근 방식은 자동화된 서버 배포에 적합합니다.

해시 검사 모드는 승인된 패키지를 담은 비공개 인덱스 서버를 운영하는 것에 대한 노동 절약형 대안입니다. 패키지를 업로드하고, ACL을 유지하고, 감사 추적을 보관할 필요가 없어집니다(감사 추적은 VCS가 요구 사항 파일에 대해 무료로 제공합니다). 또한 벤더링된 라이브러리를 대체하여 더 쉬운 업그레이드와 더 적은 VCS 잡음을 제공할 수 있습니다. 물론 비공개 인덱스나 벤더링된 라이브러리의 가용성 이점은 제공하지 않습니다.

[pip-tools](https://github.com/jazzband/pip-tools#readme)는 pip을 기반으로 하는 패키지로, 요구 사항 파일을 관리하고 생성하는 좋은 워크플로를 제공합니다.

## 휠하우스 사용하기(설치 번들이라고도 함)

[pip wheel](../cli/pip_wheel.md#pip-wheel)을 사용하면 프로젝트의 모든 의존성을 생성하고 패키징하며, 모든 컴파일을 수행한 상태로 하나의 디렉터리에 넣어 단일 아카이브로 변환할 수 있습니다. 이 아카이브를 사용하면 인덱스 서버를 사용할 수 없을 때도 설치할 수 있고, 시간이 많이 걸리는 재컴파일을 피할 수 있습니다.

예시

최신 Unix 시스템에서 번들 만들기:

```python
$ tempdir=$(mktemp -d /tmp/wheelhouse-XXXXX)
$ python -m pip wheel -r requirements.txt --wheel-dir=$tempdir
$ cwd=`pwd`
$ (cd "$tempdir"; tar -cjvf "$cwd/bundled.tar.bz2" *)
```

최신 Unix 시스템에서 번들로 설치하기:

```python
$ tempdir=$(mktemp -d /tmp/wheelhouse-XXXXX)
$ (cd $tempdir; tar -xvf /path/to/bundled.tar.bz2)
$ python -m pip install --force-reinstall --no-index --no-deps $tempdir/*
```

이러한 휠하우스에는 보통 OS와 아키텍처에 종속되는 컴파일된 패키지가 들어 있으므로, 이 아카이브를 반드시 다른 컴퓨터로 옮겨 쓸 수 있는 것은 아닙니다.

(이 방법도 요구 사항 파일을 사용하므로) 해시 검사 모드를 함께 사용하여 이후의 아카이브가 동일한 패키지로 빌드되도록 할 수도 있습니다.
