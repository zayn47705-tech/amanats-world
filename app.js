(() => {
  const status = document.getElementById('status');
  const entries = document.getElementById('entries');
  const editor = document.getElementById('editor');
  const url = window.SUPABASE_URL;
  const key = window.SUPABASE_PUBLISHABLE_KEY;
  if (!window.supabase || !url || !key || url.includes('PASTE_') || key.includes('PASTE_')) {
    status.textContent = 'Website files are ready. Supabase connection will be added in the next setup step.';
    return;
  }
  const client = window.supabase.createClient(url, key);
  const show = (message) => { status.textContent = message; };
  async function loadNotes() {
    const { data, error } = await client.from('site_content').select('*').eq('is_published', true).order('created_at', {ascending:false});
    if (error) { show('Could not load notes yet. We will check the table settings in the next step.'); return; }
    entries.replaceChildren();
    (data || []).forEach(item => {
      const article = document.createElement('article'); article.className = 'note';
      const heading = document.createElement('h2'); heading.textContent = item.title || 'A little note';
      const body = document.createElement('p'); body.textContent = item.content || item.description || '';
      article.append(heading, body); entries.append(article);
    });
  }
  document.getElementById('login-form').addEventListener('submit', async (event) => {
    event.preventDefault(); show('Signing in…');
    const { data, error } = await client.auth.signInWithPassword({email:document.getElementById('email').value,password:document.getElementById('password').value});
    if (error) { show('Login did not work. Check the email and password.'); return; }
    editor.hidden = false; show('Signed in.');
  });
  document.getElementById('note-form').addEventListener('submit', async (event) => {
    event.preventDefault(); show('Saving…');
    const { data: { user } } = await client.auth.getUser();
    const { error } = await client.from('site_content').insert({title:document.getElementById('note-title').value,content:document.getElementById('note-body').value,is_published:document.getElementById('published').checked,owner_id:user.id});
    if (error) { show('Could not save. We will check the table columns and access rules next.'); return; }
    document.getElementById('note-form').reset(); show('Note saved.'); await loadNotes();
  });
  document.getElementById('logout').addEventListener('click', async () => { await client.auth.signOut(); editor.hidden = true; show('Signed out.'); });
  loadNotes();
})();
