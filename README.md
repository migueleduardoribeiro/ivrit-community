# Ivrit · Hebraico para quem fala português

Leia Gênesis 1 e toque em בְּרֵאשִׁית para ver a pronúncia, a forma de dicionário e o significado. O leitor reúne 39 livros, com tradução em português, pronúncia aproximada e vocabulário de Strong. O tradutor de português para hebraico moderno permite praticar outras frases. A voz sintética israelense tem duas velocidades.

[Experimente no navegador](https://ivrit.lylahub.com/#biblia/Gen/1/1)

## Rodar no computador

Use Python 3.12 de 64 bits. Na raiz do projeto, com um ambiente virtual ativo, execute

~~~sh
python -m pip install -r requirements.txt
python server/api.py --local
~~~

Abra http://127.0.0.1:18736 e mantenha o terminal aberto. O servidor local serve apenas a pasta web e as rotas da API. A leitura e a vocalização escrita usam arquivos incluídos. O áudio fica desativado neste modo. Fora da lista local, o tradutor envia frases ao MyMemory pela internet. Evite texto sensível. O histórico fica no navegador.

## Hospedar com HTTPS

Exemplo para Ubuntu 24.04 com Python 3.12, pip, systemd, Nginx e Certbot. Aponte o DNS para seu servidor. Substitua ivrit.example.org pelo seu domínio em http.conf, ivrit.conf, server/api.py, android/MainActivity.java, live.cjs e bible/test.cjs. Mantenha a origem HTTPS sem barra final na API.

1. Na raiz do projeto, execute os comandos abaixo como administrador em uma instalação nova. Desative o servidor padrão do Nginx se houver conflito. Libere HTTP e HTTPS. A porta 18736 deve permanecer local.
   
~~~sh
mkdir -p /opt/ivrit /var/www/letsencrypt
cp -r web server /opt/ivrit/
python3 -m pip install --target /opt/ivrit/deps -r requirements.txt
install -m 644 ivrit.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now ivrit
install -m 644 http.conf /etc/nginx/conf.d/ivrit-http.conf
nginx -t && systemctl reload nginx
certbot certonly --webroot -w /var/www/letsencrypt --cert-name ivrit -d ivrit.example.org
install -m 644 ivrit.conf /etc/nginx/conf.d/
nginx -t && systemctl reload nginx
~~~

2. Use seu domínio também no comando do Certbot. Configure a recarga do Nginx após renovação. Confira o serviço com systemctl status ivrit e abra /#biblia/Gen/1/1 no seu domínio.
3. Para habilitar voz, ative Google Cloud Text-to-Speech em sua conta, confira preços e cotas, restrinja uma chave à API e ao IP de saída do servidor. Grave apenas seu valor em /etc/ivrit.key com proprietário root e modo 600. Descomente LoadCredential na unidade instalada, execute systemctl daemon-reload e systemctl restart ivrit. O texto de áudio é enviado ao Google ao solicitar a reprodução.
4. Preserve /var/lib/ivrit/usage.db nas atualizações. O limite local de 50 mil caracteres em 33 dias UTC vale para uma instância e inclui tentativas. Não garante gratuidade. A API é pública. Cabeçalhos de origem e limites por IP não autenticam usuários. Restrinja o acesso se necessário.

## Android

O WebView usa o mesmo site HTTPS. Troque org.example.ivrit no manifesto e na classe Java pelo seu pacote. No Windows com PowerShell 7, execute android/build.ps1 passando em ordem caminhos absolutos para Build Tools 35.0.0, plataforma Android 35 com android.jar, JDK 17 e uma pasta de saída fora do projeto. Use uma pasta de saída nova. A primeira execução cria uma assinatura própria em $HOME/.ivrit-community-signing. Preserve os arquivos e o perfil Windows e nunca os publique.

## Licenças

[MIT](LICENSE) para o código próprio. O [Nakdimon](https://github.com/elazarg/nakdimon) tem [licença MIT própria](server/nakdimon/LICENSE) e Manrope usa [SIL OFL 1.1](web/manrope.txt). Preserve os créditos dos dados abaixo e indique alterações. Os serviços externos têm termos próprios.

### Fontes e licenças

- [Bíblia Livre, Textus Receptus](https://ebible.org/porbr2018/copyright.htm) © 2018 Diego Santos, Mario Sérgio e Marco Teles, [CC BY 3.0 Brasil](https://creativecommons.org/licenses/by/3.0/br/). Usamos os primeiros 39 livros, sem marcação editorial nem notas, unindo os títulos de Salmos ao primeiro verso.
- Texto WLC em domínio público, lemas e mapeamento do [Open Scriptures Hebrew Bible Project](https://github.com/openscriptures/morphhb), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Preferência pela leitura qere onde disponível. Retirados sinais de cantilação e sinais de divisão. Aplicamos VerseMap.xml com ajustes para a edição portuguesa. Neemias 7:68 não está no WLC, por isso exibimos explicitamente Esdras 2:66 como paralelo. O leitor preserva capítulos com trechos em aramaico.
- Glosas de [Tyndale House Cambridge e STEPBible.org](https://STEPBible.github.io/STEPBible-Data/), TBESH, CC BY 4.0. Usamos o campo Gloss de autoria da equipe Tyndale, sem os textos de definições longas. Tradução local com Argos en-pt e correções manuais de termos frequentes. As glosas gerais, o alinhamento de versículos e as pronúncias aproximadas não passaram por revisão humana integral. As formas sem número próprio são exibidas como partículas. A leitura do nome divino usa Adonái ou Elohim. O áudio usa uma voz israelense moderna.

### Reconstruir dados

Execute os scripts em uma pasta de preparação separada do repositório com Python 3.14 em modo UTF-8. Use os arquivos originais abaixo. Não rode o processo na E2 Micro. Os JSON versionados já são o resultado desse processo.

1. Extraia https://ebible.org/Scriptures/porbr2018_usfm.zip em por/ e https://codeload.github.com/openscriptures/morphhb/zip/refs/heads/master em morphhb-master/.
2. Salve [TBESH](https://github.com/STEPBible/STEPBible-Data/tree/master/Lexicons) como lex.txt e extraia https://argos-net.com/v1/translate-en_pt-1_9.argosmodel em translate-en_pt-1_9/. Instale ctranslate2 e sentencepiece em um ambiente virtual.
3. Execute python CAMINHO/bible/gloss.py e python CAMINHO/bible/build.py CAMINHO/web/text a partir da pasta de preparação. Confira as contagens, os exemplos conhecidos e os avisos de correspondência antes de publicar.
4. Execute python bible/validate.py na raiz e node bible/test.cjs com playwright-core e Chrome contra o site. O teste de voz faz duas solicitações reais. Confira o WebView do Android 11 e não publique chaves ou históricos pessoais.
