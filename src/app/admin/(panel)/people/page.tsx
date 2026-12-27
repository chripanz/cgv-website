"use client";

import { useEffect, useState } from "react";
import { adminErrorMessage, adminJson } from "@/components/admin/admin-fetch";
import { AdminPageHeader, ErrorBanner, LoadingState } from "@/components/admin/ui";
import { UsersIcon } from "@/components/public/icons";

type Person = { id: string; name: string; role: string; photo_url?: string | null; order_index: number; is_active: boolean | number };
type Role = { role_key: string; label: string; order_index: number };
type ProfileImage = { id: string; title: string | null; filename: string };
const emptyPerson = { name: "", role: "presidente", photo_url: "", order_index: 0, is_active: true };

export default function PeoplePage() {
  const [people, setPeople] = useState<Person[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [images, setImages] = useState<ProfileImage[]>([]);
  const [form, setForm] = useState(emptyPerson);
  const [roleLabel, setRoleLabel] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [uploadingFor, setUploadingFor] = useState("");

  async function load() {
    try {
      const response = await adminJson<{ people: Person[]; roles: Role[] }>("/api/admin/people");
      if (response.ok) {
        const data = await response.json();
        setPeople(data.people ?? []);
        setRoles(data.roles ?? []);
        if (data.roles?.length && !data.roles.some((role: Role) => role.role_key === form.role)) setForm((current) => ({ ...current, role: data.roles[0].role_key }));
      } else throw new Error("Lista persone non disponibile. Potrebbe mancare la migrazione locale del database.");
      const mediaResponse = await adminJson<Array<ProfileImage & { kind?: string }>>("/api/admin/media?kind=immagine");
      if (mediaResponse.ok) setImages((await mediaResponse.json()).filter((item: any) => item.kind === "immagine"));
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Caricamento non riuscito."); } finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  async function createPerson(event: React.FormEvent) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const response = await adminJson("/api/admin/people", { method: "POST", body: form });
      if (!response.ok) { const data = await response.json(); throw new Error(data.error); }
      setForm({ ...emptyPerson, role: roles[0]?.role_key ?? "" }); setNotice("Persona aggiunta."); await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Salvataggio non riuscito."); } finally { setSaving(false); }
  }

  async function uploadProfileImage(file: File, targetId?: string, targetName?: string) {
    setUploadingFor(targetId ?? "new"); setError("");
    const data = new FormData();
    data.set("file", file); data.set("kind", "immagine"); data.set("title", targetName?.trim() || file.name);
    const csrfCookie = process.env.NODE_ENV === "production" ? "__Host-cgv_csrf" : "cgv_csrf";
    const token = document.cookie.match(new RegExp(`(?:^|; )${csrfCookie}=([^;]+)`))?.[1];
    try {
      const response = await fetch("/api/admin/media", { method: "POST", headers: token ? { "x-csrf-token": decodeURIComponent(token) } : undefined, body: data });
      if (!response.ok) {
        throw new Error(await adminErrorMessage(response, "Caricamento immagine non riuscito."));
      }
      const result = await response.json() as { id?: unknown };
      if (typeof result.id !== "string") throw new Error("Il server non ha restituito l’identificativo dell’immagine.");
      const photoUrl = `/api/media/${result.id}`;
      setImages((current) => [...current, { id: result.id as string, title: targetName || file.name, filename: file.name }]);
      if (targetId) setPeople((current) => current.map((person) => person.id === targetId ? { ...person, photo_url: photoUrl } : person));
      else setForm((current) => ({ ...current, photo_url: photoUrl }));
      setNotice("Immagine caricata. Salva la persona per pubblicare la foto.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Caricamento immagine non riuscito."); }
    finally { setUploadingFor(""); }
  }

  async function savePerson(person: Person) {
    setSaving(true); setError("");
    try {
      const response = await adminJson(`/api/admin/people/${person.id}`, { method: "PUT", body: person });
      if (!response.ok) { const data = await response.json(); throw new Error(data.error); }
      setNotice("Persona aggiornata."); await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Salvataggio non riuscito."); } finally { setSaving(false); }
  }

  async function addRole(event: React.FormEvent) {
    event.preventDefault(); setError(""); setSaving(true);
    try {
      const response = await adminJson("/api/admin/people/roles", { method: "POST", body: { label: roleLabel, order_index: roles.length } });
      if (!response.ok) { const data = await response.json(); throw new Error(data.error); }
      setRoleLabel(""); setNotice("Ruolo creato."); await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Creazione ruolo non riuscita."); } finally { setSaving(false); }
  }

  async function updateRole(role: Role) {
    const response = await adminJson(`/api/admin/people/roles/${role.role_key}`, { method: "PUT", body: role });
    if (!response.ok) { const data = await response.json(); setError(data.error || "Salvataggio ruolo non riuscito."); return; }
    setNotice("Ruolo aggiornato."); await load();
  }

  async function deleteRole(role: Role) {
    if (!window.confirm(`Eliminare il ruolo «${role.label}»?`)) return;
    const response = await adminJson(`/api/admin/people/roles/${role.role_key}`, { method: "DELETE" });
    if (!response.ok) { const data = await response.json(); setError(data.error || "Eliminazione ruolo non riuscita."); return; }
    setNotice("Ruolo eliminato."); await load();
  }

  async function deletePerson(person: Person) {
    if (!window.confirm(`Eliminare «${person.name}»?`)) return;
    const response = await adminJson(`/api/admin/people/${person.id}`, { method: "DELETE" });
    if (response.ok) { setNotice("Persona eliminata."); await load(); } else setError("Eliminazione non riuscita.");
  }

  return <div className="space-y-7">
    <AdminPageHeader eyebrow="Contenuti" title="Persone e ruoli" description="Gestisci nominativi, ruoli personalizzati e immagini mostrate nella pagina Il Comitato." />
    {error && <ErrorBanner>{error}</ErrorBanner>}{notice && <p role="status" className="border border-ok/25 bg-ok/10 px-4 py-3 text-sm text-ok">{notice}</p>}
    <section className="panel p-5 sm:p-6">
      <p className="eyebrow">Ruoli personalizzabili</p>
      <form onSubmit={addRole} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input aria-label="Nome del nuovo ruolo" className="field" value={roleLabel} onChange={(event) => setRoleLabel(event.target.value)} placeholder="es. Referente comunicazione" required maxLength={80} />
        <button disabled={saving} className="btn btn-marker shrink-0">Aggiungi ruolo</button>
      </form>
      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {roles.map((role) => <div key={role.role_key} className="flex items-center gap-2 border border-line bg-surface-2 p-2.5">
          <input aria-label={`Etichetta ruolo ${role.role_key}`} className="field min-w-0" value={role.label} onChange={(event) => setRoles((current) => current.map((item) => item.role_key === role.role_key ? { ...item, label: event.target.value } : item))} />
          <button type="button" onClick={() => updateRole(role)} className="btn btn-ghost px-2.5 py-2">Salva</button>
          <button type="button" onClick={() => deleteRole(role)} aria-label={`Elimina ruolo ${role.label}`} className="btn btn-ghost px-2.5 py-2 text-err">×</button>
        </div>)}
      </div>
    </section>
    <form onSubmit={createPerson} className="panel grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_90px_auto] lg:items-start">
      <div><label className="field-label" htmlFor="person-name">Nome e cognome</label><input id="person-name" className="field" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></div>
      <div><label className="field-label" htmlFor="person-role">Ruolo</label><select id="person-role" className="field" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} required>{roles.map((role) => <option key={role.role_key} value={role.role_key}>{role.label}</option>)}</select></div>
      <div><label className="field-label" htmlFor="person-photo">Immagine profilo (facoltativa)</label><input id="person-photo" list="profile-images" className="field" value={form.photo_url} onChange={(event) => setForm({ ...form, photo_url: event.target.value })} placeholder="Scegli o incolla un URL" /><label className="mt-2 block text-xs text-fog">Carica qui una foto <input type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block w-full text-xs" disabled={uploadingFor === "new"} onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadProfileImage(file, undefined, form.name); event.target.value = ""; }} /></label><datalist id="profile-images">{images.map((image) => <option key={image.id} value={`/api/media/${image.id}`}>{image.title || image.filename}</option>)}</datalist></div>
      <div><label className="field-label" htmlFor="person-order">Ordine</label><input id="person-order" type="number" className="field" value={form.order_index} onChange={(event) => setForm({ ...form, order_index: Number(event.target.value) })} /></div>
      <button disabled={saving || roles.length === 0} className="btn btn-marker h-[42px] lg:mt-[1.65rem]">Aggiungi</button>
    </form>
    {loading ? <LoadingState label="Caricamento nominativi…" /> : <div className="space-y-3">
      {people.map((person) => <div key={person.id} className="panel grid gap-3 p-4 sm:grid-cols-[56px_1.2fr_1fr_1fr_80px_auto] sm:items-start">
        {person.photo_url ? <img src={person.photo_url} alt="" className="h-14 w-14 border border-line object-cover" /> : <span className="flex h-14 w-14 items-center justify-center border border-line bg-surface-2 text-fog"><UsersIcon className="h-5 w-5" /></span>}
        <input aria-label="Nome" className="field" value={person.name} onChange={(event) => setPeople((current) => current.map((item) => item.id === person.id ? { ...item, name: event.target.value } : item))} />
        <select aria-label="Ruolo" className="field" value={person.role} onChange={(event) => setPeople((current) => current.map((item) => item.id === person.id ? { ...item, role: event.target.value } : item))}>{roles.map((role) => <option key={role.role_key} value={role.role_key}>{role.label}</option>)}</select>
        <div><input aria-label="Indirizzo immagine" list="profile-images" className="field" value={person.photo_url ?? ""} onChange={(event) => setPeople((current) => current.map((item) => item.id === person.id ? { ...item, photo_url: event.target.value } : item))} placeholder="URL foto" /><label className="mt-1 block text-[11px] text-fog">Carica foto <input type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block w-full text-[11px]" disabled={uploadingFor === person.id} onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadProfileImage(file, person.id, person.name); event.target.value = ""; }} /></label></div>
        <input aria-label="Ordine" type="number" className="field" value={person.order_index} onChange={(event) => setPeople((current) => current.map((item) => item.id === person.id ? { ...item, order_index: Number(event.target.value) } : item))} />
        <label className="flex items-center gap-2 text-sm sm:col-span-full"><input type="checkbox" checked={Boolean(person.is_active)} onChange={(event) => setPeople((current) => current.map((item) => item.id === person.id ? { ...item, is_active: event.target.checked } : item))} /> Visibile sul sito</label>
        <div className="flex gap-2"><button disabled={saving} onClick={() => savePerson(person)} className="btn btn-ghost px-3">Salva</button><button onClick={() => deletePerson(person)} className="btn btn-ghost px-3 text-err">Elimina</button></div>
      </div>)}
      {people.length === 0 && <div className="panel p-8 text-center text-mist"><UsersIcon className="mx-auto mb-3 h-6 w-6" />Nessun nominativo inserito.</div>}
    </div>}
  </div>;
}
