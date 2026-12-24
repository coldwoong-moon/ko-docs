<!-- 원문: https://docs.pytest.org/en/stable/how-to/bash-completion.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# bash 자동 완성을 설정하는 방법

셸로 bash를 사용하는 경우 `pytest`는 argcomplete(<https://kislyuk.github.io/argcomplete/>)를 사용해 자동 완성을 할 수 있습니다. 이를 위해서는 `argcomplete`를 설치하고 **또한** 활성화해야 합니다.

다음과 같이 argcomplete를 설치합니다.

```bash
sudo pip install 'argcomplete>=0.5.7'
```

argcomplete를 지원하는 모든 Python 애플리케이션에 전역으로 활성화하려면 다음을 실행합니다.

```bash
sudo activate-global-python-argcomplete
```

`pytest`에 대해 영구적으로(전역은 아님) 활성화하려면 다음을 사용합니다.

```bash
register-python-argcomplete pytest >> ~/.bashrc
```

`pytest`에 대해서만 argcomplete를 한 번 활성화하려면 다음을 사용합니다.

```bash
eval "$(register-python-argcomplete pytest)"
```
