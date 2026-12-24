<!-- 원문: https://requests.readthedocs.io/en/latest/user/install/ | Requests 2.34.2 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Requests 설치

문서의 이 부분에서는 Requests의 설치를 다룹니다. 모든 소프트웨어 패키지를 사용하는 첫 번째 단계는 제대로 설치하는 것입니다.

## $ python -m pip install requests

Requests를 설치하려면 원하는 터미널에서 다음의 간단한 명령을 실행하기만 하면 됩니다:

```python
$ python -m pip install requests
```

## 소스 코드 얻기

Requests는 GitHub에서 활발히 개발되고 있으며, 코드는 [항상 제공됩니다](https://github.com/psf/requests).

공개 저장소를 클론하거나:

```python
$ git clone https://github.com/psf/requests.git
```

[tarball](https://github.com/psf/requests/tarball/main)을 다운로드할 수 있습니다:

```python
$ curl -OL https://github.com/psf/requests/tarball/main
# optionally, zipball is also available (for Windows users).
```

소스 사본이 있으면, 자신의 Python 패키지에 포함하거나 site-packages에 쉽게 설치할 수 있습니다:

```python
$ cd requests
$ python -m pip install .
```
