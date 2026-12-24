<!-- 원문: https://git-scm.com/book/en/v2/Git-on-the-Server-Generating-Your-SSH-Public-Key | Git (Pro Git) 2판 | 라이선스: CC BY-NC-SA 3.0 | 번역 상태: 완료 -->

# SSH 공개키 만들기

많은 Git 서버들은 SSH 공개키로 인증한다.
공개키를 사용하려면 일단 공개키를 만들어야 한다.
공개키를 만드는 방법은 모든 운영체제가 비슷하다.
먼저 키가 있는지부터 확인하자.
사용자의 SSH 키들은 기본적으로 사용자의 `~/.ssh` 디렉토리에 저장한다.
그래서 만약 디렉토리의 파일을 살펴보면 이미 공개키가 있는지 확인할 수 있다.

```
$ cd ~/.ssh
$ ls
authorized_keys2  id_dsa       known_hosts
config            id_dsa.pub
```

id_dsa나 id_rsa라는 파일 이름이 보일 것이고 이에 같은 파일명의 `.pub` 라는 확장자가 붙은 파일이 하나 더 있을 것이다.
그중 `.pub` 파일이 공개키이고 다른 파일은 개인키다.
만약 이 파일들이 없거나 `.ssh` 디렉토리도 없으면 `ssh-keygen` 이라는 프로그램으로 키를 생성해야 한다. `ssh-keygen` 프로그램은 Linux나 macOS의 SSH 패키지에 포함돼 있고 Windows는 'Git for Windows' 안에 들어 있다.

```
$ ssh-keygen -o
Generating public/private rsa key pair.
Enter file in which to save the key (/home/schacon/.ssh/id_rsa):
Created directory '/home/schacon/.ssh'.
Enter passphrase (empty for no passphrase):
Enter same passphrase again:
Your identification has been saved in /home/schacon/.ssh/id_rsa.
Your public key has been saved in /home/schacon/.ssh/id_rsa.pub.
The key fingerprint is:
d0:82:24:8e:d7:f1:bb:9b:33:53:96:93:49:da:9b:e3 schacon@mylaptop.local
```

먼저 키를 저장할 위치(`.ssh/id_rsa`)를 확인하고 나서 암호(Passphrase)를 두 번 묻는다. 키를 사용할 때 암호를 입력하고 싶지 않다면 비워 둘 수 있다.
암호를 사용한다면 반드시 `-o` 옵션을 추가하자. 이 옵션은 기본 형식보다 무차별 대입(Brute-force) 암호 해독에 더 강한 형식으로 개인키를 저장한다.
매번 암호를 입력하지 않도록 `ssh-agent` 도구를 사용할 수도 있다.

다음은 사용자가 자신의 공개키를 Git 서버 관리자에게 보내야 한다.
사용자는 `.pub` 파일의 내용을 복사하여 이메일을 보내기만 하면 된다.
공개키는 아래와 같이 생겼다.

```
$ cat ~/.ssh/id_rsa.pub
ssh-rsa AAAAB3NzaC1yc2EAAAABIwAAAQEAklOUpkDHrfHY17SbrmTIpNLTGK9Tjom/BWDSU
GPl+nafzlHDTYW7hdI4yZ5ew18JH4JW9jbhUFrviQzM7xlELEVf4h9lFX5QVkbPppSwg0cda3
Pbv7kOdJ/MTyBlWXFCR+HAo3FXRitBqxiX1nKhXpHAZsMciLq8V6RjsNAQwdsdMFvSlVK/7XA
t3FaoJoAsncM1Q9x5+3V0Ww68/eIFmb1zuUFljQJKprrX88XypNDvjYNby6vw/Pb0rwert/En
mZ+AW4OZPnTPI89ZPmVMLuayrD2cE86Z/il8b+gw3r3+1nKatmIkjn2so1d01QraTlMqVSsbx
NrRFi9wrf+M7Q== schacon@mylaptop.local
```

여러 운영체제에서 SSH 키를 만드는 자세한 방법은 GitHub의 SSH 키 가이드 <https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent> 를 참고하자.
