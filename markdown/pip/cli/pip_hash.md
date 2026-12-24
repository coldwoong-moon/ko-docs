<!-- 원문: https://pip.pypa.io/en/stable/cli/pip_hash.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip hash

## 사용법

Unix/macOSWindows

```python
python -m pip hash [options] <file> ...
```

```python
py -m pip hash [options] <file> ...
```

## 설명

로컬 패키지 아카이브의 해시를 계산합니다.

이 해시는 요구 사항 파일에서 --hash와 함께 사용하여 반복 가능한 설치를 할 수 있습니다.

### 개요

`pip hash`는 [해시 검사 모드](../topics/secure-installs.md#hash-checking-mode)에서 사용할 해시 다이제스트를 얻는 편리한 방법이며, 특히 아카이브가 여러 개인 패키지에 유용합니다. `pip install --require-hashes ...`의 오류 메시지는 해시 하나를 알려 주지만, (소스와 바이너리처럼) 아카이브가 여러 개이면 나머지는 직접 내려받아 해시를 계산해야 합니다. 그렇지 않으면 [pip install](pip_install.md#pip-install)에 [--no-binary](pip_install.md#install-no-binary) 같은 다른 옵션 조합을 전달할 때 잘못된 해시 불일치가 발생할 수 있습니다.

## 옵션

**-a, --algorithm <algorithm>**
  사용할 해시 알고리즘: sha256, sha384, sha512 중 하나

  (환경 변수: `PIP_ALGORITHM`)

## 예시

내려받은 아카이브의 해시를 계산합니다.

Unix/macOSWindows

```console
$ python -m pip download SomePackage
Collecting SomePackage
   Downloading SomePackage-2.2.tar.gz
   Saved ./pip_downloads/SomePackage-2.2.tar.gz
Successfully downloaded SomePackage
$ python -m pip hash ./pip_downloads/SomePackage-2.2.tar.gz
./pip_downloads/SomePackage-2.2.tar.gz:
--hash=sha256:93e62e05c7ad3da1a233def6731e8285156701e3419a5fe279017c429ec67ce0
```

```console
C:\> py -m pip download SomePackage
Collecting SomePackage
   Downloading SomePackage-2.2.tar.gz
   Saved ./pip_downloads/SomePackage-2.2.tar.gz
Successfully downloaded SomePackage
C:\> py -m pip hash ./pip_downloads/SomePackage-2.2.tar.gz
./pip_downloads/SomePackage-2.2.tar.gz:
--hash=sha256:93e62e05c7ad3da1a233def6731e8285156701e3419a5fe279017c429ec67ce0
```
